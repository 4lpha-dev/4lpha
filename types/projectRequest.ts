export type RequestStatus = "received";

export type EmailStatus =
  | "pending"
  | "accepted"
  | "failed"
  | "delivered"
  | "bounced";

export interface ProjectRequestEmailData {
  requestId: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  projectType: string;
  message: string;
  submittedAt: Date;
}
