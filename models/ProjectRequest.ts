import mongoose, { InferSchemaType, Model } from "mongoose";

const projectRequestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    service: { type: String, required: true },
    projectType: { type: String, required: true },
    message: { type: String, required: true, trim: true },
    requestStatus: { type: String, enum: ["received"], default: "received" },
    emailStatus: {
      type: String,
      enum: ["pending", "accepted", "failed", "delivered", "bounced"],
      default: "pending",
    },
    emailId: { type: String, default: null },
    emailError: { type: String, default: null },
  },
  { timestamps: true, collection: "project_requests" },
);

export type ProjectRequestDocument = InferSchemaType<typeof projectRequestSchema>;

export const ProjectRequest =
  (mongoose.models.ProjectRequest as Model<ProjectRequestDocument>) ||
  mongoose.model<ProjectRequestDocument>("ProjectRequest", projectRequestSchema);
