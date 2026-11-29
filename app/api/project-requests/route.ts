import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { connectToDatabase } from "@/lib/mongodb";
import { ProjectRequest } from "@/models/ProjectRequest";
import { projectRequestSchema } from "@/schemas/projectRequest.schema";
import { sendProjectRequestEmail } from "@/services/email.service";

const MAX_BODY_SIZE = 16_384;

interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds?: number;
}

async function checkRateLimit(request: Request): Promise<RateLimitResult> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!redisUrl || !redisToken) {
    return { allowed: true };
  }

  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
  const limit = Math.max(1, Number(process.env.RATE_LIMIT_REQUESTS || "5"));
  const windowSeconds = Math.max(1, Number(process.env.RATE_LIMIT_WINDOW_SECONDS || "60"));
  const key = `project-request:${ip}`;

  try {
    const pipelineResponse = await fetch(`${redisUrl}/pipeline`, {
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

    if (!pipelineResponse.ok) {
      console.error("Distributed rate limiter is unavailable.");
      return { allowed: true };
    }

    const pipeline = (await pipelineResponse.json()) as Array<{ result?: number }>;
    const count = pipeline[0]?.result ?? 0;

    if (count > limit) {
      return { allowed: false, retryAfterSeconds: windowSeconds };
    }

    return { allowed: true };
  } catch {
    console.error("Distributed rate limiter request failed.");
    return { allowed: true };
  }
}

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
    console.log("arraive to api post req")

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

  const parsed = projectRequestSchema.safeParse(body);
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

  const rateLimit = await checkRateLimit(request);
  if (!rateLimit.allowed) {
    const headers = new Headers();
    if (rateLimit.retryAfterSeconds) {
      headers.set("Retry-After", String(rateLimit.retryAfterSeconds));
    }

    return NextResponse.json(
      {
        success: false,
        message: "Too many requests. Please try again later.",
      },
      { status: 429, headers },
    );
  }

  try {
    await connectToDatabase();
    console.log("log from crate record end point")
    const document = await ProjectRequest.create({
      ...parsed.data,
      requestStatus: "received",
      emailStatus: "pending",
      emailId: null,
      emailError: null,
    });

    const requestId = document._id.toString();
    const emailResult = await sendProjectRequestEmail({
      requestId,
      name: document.name,
      email: document.email,
      phone: document.phone,
      service: document.service,
      projectType: document.projectType,
      message: document.message,
      submittedAt: document.createdAt,
    });

    if (emailResult.success) {
      try {
        await ProjectRequest.updateOne(
          { _id: document._id },
          {
            $set: {
              emailStatus: "accepted",
              emailId: emailResult.emailId ?? null,
              emailError: null,
            },
          },
        );
      } catch {
        console.error("Failed to reconcile accepted email status", {
          requestId,
        });
      }

      return NextResponse.json(
        {
          success: true,
          message: "Project request received successfully.",
          requestId,
          data: { requestStatus: "received", emailStatus: "accepted" },
        },
        { status: 201 },
      );
    }

    try {
      await ProjectRequest.updateOne(
        { _id: document._id },
        {
          $set: {
            emailStatus: "failed",
            emailId: null,
            emailError: emailResult.error || "Email service request failed.",
          },
        },
      );
    } catch {
      console.error("Failed to reconcile failed email status", { requestId });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Project request received successfully.",
        requestId,
        data: { requestStatus: "received", emailStatus: "failed" },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Project request processing failed." );
    console.log( error)
    return NextResponse.json(
      {
        success: false,
        message: "Unable to process your request. Please try again later.",
      },
      { status: 500 },
    );
  }
}


// ======================================================



// import { NextResponse } from "next/server";

// import { connectToDatabase } from "@/lib/mongodb";
// import { ProjectRequest } from "@/models/ProjectRequest";

// import { projectRequestSchema } from "@/schemas/projectRequest.schema";

// // import { projectRequestLimiter } from "@/lib/rate-limit";
// // import { enforceRateLimit } from "@/lib/api-rate-limit";

// import { sendProjectRequestEmail } from "@/services/email.service";

// const MAX_BODY_SIZE = 16_384;

// export async function POST(request: Request) {

//   // 1. Check body size
//   const contentLength = request.headers.get("content-length");

//   if (
//     contentLength &&
//     Number.isFinite(Number(contentLength)) &&
//     Number(contentLength) > MAX_BODY_SIZE
//   ) {
//     return NextResponse.json(
//       { success: false, message: "Request body is too large." },
//       { status: 413 }
//     );
//   }

//   // 2. Rate limiting
//   const ip =
//     request.headers.get("x-real-ip") ||
//     request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();

//   if (!ip) {
//     return NextResponse.json(
//       { success: false, message: "Unable to identify client." },
//       { status: 400 }
//     );
//   }

//   // const rateLimitResponse = await enforceRateLimit(
//   //   projectRequestLimiter,
//   //   `ip:${ip}`
//   // );

//   // if (rateLimitResponse) {
//   //   return rateLimitResponse;
//   // }

//   // 3. Parse JSON
//   let body: unknown;

//   try {
//     const text = await request.text();

//     if (Buffer.byteLength(text, "utf8") > MAX_BODY_SIZE) {
//       return NextResponse.json(
//         { success: false, message: "Request body is too large." },
//         { status: 413 }
//       );
//     }

//     body = text ? JSON.parse(text) : {};

//   } catch {
//     return NextResponse.json(
//       { success: false, message: "Invalid JSON request body." },
//       { status: 400 }
//     );
//   }

//   // 4. Zod validation
//   const parsed = projectRequestSchema.safeParse(body);

//   if (!parsed.success) {
//     return NextResponse.json(
//       {
//         success: false,
//         message: "Validation failed.",
//         errors: parsed.error.flatten().fieldErrors,
//       },
//       { status: 400 }
//     );
//   }

//   // 5. Database + business logic
//   try {
//     await connectToDatabase();

//     const document = await ProjectRequest.create({
//       ...parsed.data,
//       requestStatus: "received",
//       emailStatus: "pending",
//     });

//     // Continue with your existing email logic...

//     return NextResponse.json(
//       {
//         success: true,
//         message: "Project request received successfully.",
//         requestId: document._id.toString(),
//       },
//       { status: 201 }
//     );

//   } catch (error) {
//     console.error("Project request processing failed:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Unable to process your request.",
//       },
//       { status: 500 }
//     );
//   }
// }