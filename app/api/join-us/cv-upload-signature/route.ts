import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

import {
  createCVUploadTicket,
  CV_FOLDER,
  MAX_CV_SIZE,
} from "@/lib/join-us-cv";

const MAX_REQUEST_SIZE = 2_048;
const TURNSTILE_ACTION = "join_us_cv_signature";

const uploadRequestSchema = z.object({
  fileName: z.string().trim().min(1).max(255).regex(/\.(pdf|doc|docx)$/i),
  fileSize: z.number().int().positive().max(MAX_CV_SIZE),
  verificationToken: z.string().trim().min(1).max(2048),
});

type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number }
  | { allowed: false; unavailable: true };

async function checkRateLimit(request: Request): Promise<RateLimitResult> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!redisUrl || !redisToken) {
    return { allowed: false, unavailable: true };
  }

  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (!ip) {
    return { allowed: false, unavailable: true };
  }

  const limit = Number.parseInt(
    process.env.CV_UPLOAD_RATE_LIMIT_REQUESTS || "3",
    10,
  );
  const windowSeconds = Number.parseInt(
    process.env.CV_UPLOAD_RATE_LIMIT_WINDOW_SECONDS || "60",
    10,
  );
  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    !Number.isSafeInteger(windowSeconds) ||
    windowSeconds < 1
  ) {
    console.error("Join Us CV rate limit configuration is invalid.");
    return { allowed: false, unavailable: true };
  }

  try {
    const url = new URL("/pipeline", redisUrl);
    if (url.protocol !== "https:") {
      throw new Error("Upstash REST URL must use HTTPS.");
    }
    const key = `join-us-cv-signature:${createHash("sha256")
      .update(ip)
      .digest("hex")}`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redisToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, windowSeconds],
      ]),
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Upstash returned ${response.status}.`);
    }

    const result: unknown = await response.json();
    const firstResult =
      Array.isArray(result) &&
      typeof result[0] === "object" &&
      result[0] !== null
        ? (result[0] as { result?: unknown; error?: unknown })
        : null;
    if (
      !Array.isArray(result) ||
      typeof firstResult?.result !== "number" ||
      result.some(
        (item) =>
          typeof item === "object" &&
          item !== null &&
          "error" in item &&
          Boolean(item.error),
      )
    ) {
      throw new Error("Upstash returned an invalid rate-limit response.");
    }

    return firstResult.result > limit
      ? { allowed: false, retryAfterSeconds: windowSeconds }
      : { allowed: true };
  } catch (error) {
    console.error("Join Us CV rate limiter is unavailable:", error);
    return { allowed: false, unavailable: true };
  }
}

async function verifyTurnstile(
  token: string,
  secret: string,
): Promise<boolean | null> {
  const body = new URLSearchParams({ secret, response: token });

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw new Error(`Turnstile returned ${response.status}.`);
    }

    const result: unknown = await response.json();
    if (typeof result !== "object" || result === null) {
      throw new Error("Turnstile returned an invalid response.");
    }

    const verification = result as { success?: unknown; action?: unknown };
    return (
      verification.success === true &&
      verification.action === TURNSTILE_ACTION
    );
  } catch (error) {
    console.error("Turnstile verification is unavailable:", error);
    return null;
  }
}

export async function POST(request: Request) {
  const rateLimit = await checkRateLimit(request);
  if (!rateLimit.allowed) {
    if ("unavailable" in rateLimit) {
      return NextResponse.json(
        { success: false, message: "CV uploads are temporarily unavailable." },
        { status: 503 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Too many upload attempts. Please try again later.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_REQUEST_SIZE) {
    return NextResponse.json(
      { success: false, message: "Request body is too large." },
      { status: 413 },
    );
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (Buffer.byteLength(text, "utf8") > MAX_REQUEST_SIZE) {
      return NextResponse.json(
        { success: false, message: "Request body is too large." },
        { status: 413 },
      );
    }
    body = text ? JSON.parse(text) : {};
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = uploadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Choose a PDF, DOC, or DOCX file no larger than 10 MB.",
      },
      { status: 400 },
    );
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const uploadPreset = process.env.CLOUDINARY_CV_UPLOAD_PRESET;
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;

  if (!cloudName || !apiKey || !apiSecret || !uploadPreset || !turnstileSecret) {
    console.error("Join Us CV upload or Turnstile is not configured.");
    return NextResponse.json(
      { success: false, message: "CV uploads are temporarily unavailable." },
      { status: 503 },
    );
  }

  const turnstileValid = await verifyTurnstile(
    parsed.data.verificationToken,
    turnstileSecret,
  );
  if (turnstileValid === null) {
    return NextResponse.json(
      { success: false, message: "Verification is temporarily unavailable." },
      { status: 503 },
    );
  }
  if (!turnstileValid) {
    return NextResponse.json(
      { success: false, message: "Verification failed. Please try again." },
      { status: 400 },
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const extension = parsed.data.fileName.split(".").pop()?.toLowerCase();
  const publicId = `${randomUUID()}.${extension}`;
  const params = {
    folder: CV_FOLDER,
    overwrite: false,
    public_id: publicId,
    timestamp,
    type: "private",
    upload_preset: uploadPreset,
    context: "join_us_cv=1",
  };
  const signatureParams: Record<string, string | number | boolean> = params;
  const signatureBase = Object.keys(signatureParams)
    .sort()
    .map((key) => `${key}=${signatureParams[key]}`)
    .join("&");
  const signature = createHash("sha1")
    .update(`${signatureBase}${apiSecret}`)
    .digest("hex");

  return NextResponse.json(
    {
      success: true,
      cloudName,
      apiKey,
      timestamp,
      signature,
      folder: CV_FOLDER,
      publicId,
      type: params.type,
      uploadPreset,
      context: params.context,
      uploadTicket: createCVUploadTicket(publicId, timestamp, apiSecret),
    },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}
