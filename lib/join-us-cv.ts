import { createHmac, timingSafeEqual } from "node:crypto";

export const MAX_CV_SIZE = 10 * 1024 * 1024;
export const CV_FOLDER = "4lpha/cvs";
export const CV_FORMATS = ["pdf", "doc", "docx"] as const;
export const CV_UPLOAD_TICKET_TTL_SECONDS = 55 * 60;
const CV_PUBLIC_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(pdf|doc|docx)$/i;

export interface VerifiedJoinUsCV {
  publicId: string;
  format: (typeof CV_FORMATS)[number];
  size: number;
  resourceType: "raw";
  deliveryType: "private";
}

export function createCVUploadTicket(
  publicId: string,
  timestamp: number,
  apiSecret: string,
) {
  const signature = createHmac("sha256", apiSecret)
    .update(`join-us-cv:${publicId}:${timestamp}`)
    .digest("hex");

  return `${timestamp}.${signature}`;
}

export function normalizeCVPublicId(publicId: string) {
  const folderPrefix = `${CV_FOLDER}/`;
  const normalized = publicId.startsWith(folderPrefix)
    ? publicId.slice(folderPrefix.length)
    : publicId;

  return CV_PUBLIC_ID_PATTERN.test(normalized) ? normalized : null;
}

export function verifyCVUploadTicket(
  publicId: string,
  ticket: string,
  apiSecret: string,
  now = Math.floor(Date.now() / 1000),
) {
  const [timestampValue, signature, ...extra] = ticket.split(".");
  const timestamp = Number(timestampValue);

  if (
    extra.length > 0 ||
    !Number.isSafeInteger(timestamp) ||
    timestamp > now + 60 ||
    now - timestamp > CV_UPLOAD_TICKET_TTL_SECONDS ||
    !/^[a-f0-9]{64}$/.test(signature ?? "")
  ) {
    return false;
  }

  const expected = createHmac("sha256", apiSecret)
    .update(`join-us-cv:${publicId}:${timestamp}`)
    .digest();
  const actual = Buffer.from(signature, "hex");

  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function verifyCloudinaryCV({
  publicId,
  cloudName,
  apiKey,
  apiSecret,
}: {
  publicId: string;
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}): Promise<VerifiedJoinUsCV | null> {
  const normalizedPublicId = normalizeCVPublicId(publicId);
  if (!normalizedPublicId) {
    return null;
  }

  const expectedFormat = normalizedPublicId.split(".").pop();
  const encodedPublicId = publicId
    .split("/")
    .map(encodeURIComponent)
    .join("/");
  const endpoint = new URL(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/resources/raw/upload/${encodedPublicId}`,
  );
  const response = await fetch(endpoint, {
    headers: {
      Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`,
    },
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Cloudinary Admin API returned ${response.status}.`);
  }

  const asset: unknown = await response.json();
  if (!isRecord(asset)) {
    return null;
  }

  const context = isRecord(asset.context) ? asset.context : null;
  const customContext =
    context && isRecord(context.custom) ? context.custom : null;
  const format =
    typeof asset.format === "string" ? asset.format.toLowerCase() : "";
  const folder =
    typeof asset.asset_folder === "string"
      ? asset.asset_folder
      : asset.folder;
  const createdAt =
    typeof asset.created_at === "string"
      ? Date.parse(asset.created_at)
      : Number.NaN;
  const bytes = asset.bytes;

  if (
    asset.public_id !== publicId ||
    asset.resource_type !== "raw" ||
    asset.type !== "private" ||
    folder !== CV_FOLDER ||
    customContext?.join_us_cv !== "1" ||
    !(CV_FORMATS as readonly string[]).includes(format) ||
    format !== expectedFormat ||
    typeof bytes !== "number" ||
    !Number.isSafeInteger(bytes) ||
    bytes <= 0 ||
    bytes > MAX_CV_SIZE ||
    !Number.isFinite(createdAt)
  ) {
    return null;
  }

  return {
    publicId,
    format: format as VerifiedJoinUsCV["format"],
    size: bytes,
    resourceType: "raw",
    deliveryType: "private",
  };
}
