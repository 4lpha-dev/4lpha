import { ZodError } from "zod";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

// Zod validation schema
import { joinUs as joinUsSchema } from "@/schemas/joinUs.schema";

// Mongoose database model
import { joinUs as JoinUsModel } from "@/models/joinUs";
import {
  normalizeCVPublicId,
  verifyCloudinaryCV,
  verifyCVUploadTicket,
} from "@/lib/join-us-cv";

const MAX_BODY_SIZE = 16_384;

function validationErrors(error: ZodError) {
  const result: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const field = issue.path[0]?.toString() || "form";
    result[field] ??= [];
    result[field].push(issue.message);
  }

  return result;
}

export async function POST(request: Request) {
  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_BODY_SIZE) {
    return NextResponse.json(
      { success: false, message: "Request body is too large." },
      { status: 413 },
    );
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (Buffer.byteLength(text, "utf8") > MAX_BODY_SIZE) {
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

  const parsed = joinUsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Validation failed.",
        errors: validationErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    console.error("Cloudinary CV verification is not configured.");
    return NextResponse.json(
      {
        success: false,
        message: "CV verification is temporarily unavailable.",
      },
      { status: 503 },
    );
  }

  const { publicId, uploadTicket } = parsed.data.cv;
  const normalizedPublicId = normalizeCVPublicId(publicId);
  if (
    !normalizedPublicId ||
    !verifyCVUploadTicket(normalizedPublicId, uploadTicket, apiSecret)
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Validation failed.",
        errors: { cv: ["Upload a new CV before submitting the application."] },
      },
      { status: 400 },
    );
  }

  let verifiedCV: Awaited<ReturnType<typeof verifyCloudinaryCV>>;
  try {
    verifiedCV = await verifyCloudinaryCV({
      publicId,
      cloudName,
      apiKey,
      apiSecret,
    });
  } catch (error) {
    console.error("Cloudinary CV verification failed:", error);
    return NextResponse.json(
      { success: false, message: "CV verification is temporarily unavailable." },
      { status: 502 },
    );
  }
  if (!verifiedCV) {
    return NextResponse.json(
      {
        success: false,
        message: "Validation failed.",
        errors: { cv: ["The uploaded CV could not be verified."] },
      },
      { status: 400 },
    );
  }

  try {
    await connectToDatabase();

    const newJoinUs = await JoinUsModel.create({
      ...parsed.data,
      cv: verifiedCV,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Join Us request submitted successfully.",
        requestId: newJoinUs._id.toString(),
      },
      { status: 201 },
    );

  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { success: false, message: "This CV has already been submitted." },
        { status: 409 },
      );
    }

    console.error("Error saving Join Us request:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to submit Join Us request.",
      },
      { status: 500 },
    );
  }
}


export async function GET() {
  return NextResponse.json(
    { success: false, message: "Method not allowed." },
    { status: 405, headers: { Allow: "POST" } },
  );
}