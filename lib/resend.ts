import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;

export function getResendClient(): Resend {
  if (!resendApiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  return new Resend(resendApiKey);
}
