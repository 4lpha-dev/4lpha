import { ZodError } from "zod";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

// Zod validation schema
import { joinUs as joinUsSchema } from "@/schemas/joinUs.schema";

// Mongoose database model
import { joinUs as JoinUsModel } from "@/models/joinUs";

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


  try {
    await connectToDatabase();

    const newJoinUs = await JoinUsModel.create(parsed.data);

    return NextResponse.json(
      {
        success: true,
        message: "Join Us request submitted successfully.",
        requestId: newJoinUs._id.toString(),
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Error saving Join Us request:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to submit Join Us request.",
      },
      { status: 500 }
    );
  }
}


export async function GET() {
  try {
    await connectToDatabase();
    const requests = await JoinUsModel.find().lean();

    return NextResponse.json(
      {
        success: true,
        data: requests,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching Join Us requests:", error);
  }
}