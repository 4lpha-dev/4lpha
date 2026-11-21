import { getResendClient } from "@/lib/resend";
import type { ProjectRequestEmailData } from "@/types/projectRequest";

export interface EmailSendResult {
  success: boolean;
  emailId?: string;
  error?: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function sendProjectRequestEmail(
  data: ProjectRequestEmailData,
): Promise<EmailSendResult> {
  const adminEmail = "4lpha.digital@gmail.com";
  // process.env.ADMIN_EMAIL;
  const emailFrom = "4LPHA Portfolio <onboarding@resend.dev>";
  // process.env.EMAIL_FROM;
  console.log("log from email send mail start")
  if (!adminEmail || !emailFrom) {
    return { success: false, error: "Email service is not configured." };
  }

  try {
    console.log("log from email sender endpoint")
    const resend = getResendClient();
    const safe = {
      name: escapeHtml(data.name),
      email: escapeHtml(data.email),
      phone: escapeHtml(data.phone),
      service: escapeHtml(data.service),
      projectType: escapeHtml(data.projectType),
      message: escapeHtml(data.message),
    };

    const submittedDate = data.submittedAt.toLocaleString("en-US", {
      dateStyle: "full",
      timeStyle: "long",
    });

    const html = `<!doctype html>
<html><body style="margin:0;background:#f4f7fa;font-family:Arial,sans-serif;color:#172b3a">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border:1px solid #dbe4ea;border-radius:8px;overflow:hidden">
<tr><td style="padding:24px;background:#091a2b;color:#ffffff"><h1 style="margin:0;font-size:22px">New Project Request</h1></td></tr>
<tr><td style="padding:24px">
<p><strong>Client name:</strong> ${safe.name}</p>
<p><strong>Client email:</strong> ${safe.email}</p>
<p><strong>Phone:</strong> ${safe.phone}</p>
<p><strong>Service:</strong> ${safe.service}</p>
<p><strong>Project type:</strong> ${safe.projectType}</p>
<p><strong>Submission date:</strong> ${escapeHtml(submittedDate)}</p>
<p><strong>Request ID:</strong> ${escapeHtml(data.requestId)}</p>
<hr style="border:0;border-top:1px solid #dbe4ea;margin:20px 0">
<p><strong>Project description</strong></p>
<p style="line-height:1.6;white-space:pre-wrap">${safe.message}</p>
</td></tr></table></td></tr></table></body></html>`;

    const text = [
      "New Project Request",
      `Client name: ${data.name}`,
      `Client email: ${data.email}`,
      `Phone: ${data.phone}`,
      `Service: ${data.service}`,
      `Project type: ${data.projectType}`,
      `Submission date: ${submittedDate}`,
      `Request ID: ${data.requestId}`,
      "",
      "Project description:",
      data.message,
    ].join("\n");

    const result = await resend.emails.send({
      from: emailFrom,
      to: [adminEmail],
      replyTo: data.email,
      subject: `New Project Request - ${data.service}`,
      html,
      text,
    });

    if (result.error) {
      console.error("[Resend] Email rejected:", result.error);

      return {
        success: false,
        error: result.error.message,
      };
    }

    return { success: true, emailId: result.data?.id };
  }  catch (error) {
  console.error("[Resend] Email sending exception:", error);

  return {
    success: false,
    error:
      error instanceof Error
        ? error.message
        : "Unknown email sending error.",
  };
}
}
