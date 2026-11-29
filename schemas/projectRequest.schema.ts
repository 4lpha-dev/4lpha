import { z } from "zod";

export const serviceValues = [
  "web-design",
  "mobile-apps",
  "digital-marketing",
  "seo",
  "ecommerce",
  "hosting",
  "crm",
  "odoo",
  "branding",
  "custom-web",
  "content-writing",
  "technical-support",
] as const;

export const projectTypeValues = [
  "website",
  "mobile-app",
  "online-store",
  "custom-software",
  "crm-erp",
  "other",
] as const;

export const projectRequestSchema = z.object({
  name: z
    .string({ error: "Name is required." })
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(100, "Name must contain at most 100 characters."),
  email: z
    .string({ error: "Email is required." })
    .trim()
    .toLowerCase()
    .email("Invalid email address.")
    .max(254, "Email must contain at most 254 characters."),
  phone: z
    .string({ error: "Phone is required." })
    .trim()
    .regex(/^\+[1-9]\d{1,14}$/, "Enter a valid international phone number.")
    .max(20, "Phone must contain at most 20 characters."),
  service: z.enum(serviceValues, {
    error: (issue) =>
      issue.input === undefined ? "Service is required." : "Invalid service.",
  }),
  projectType: z.enum(projectTypeValues, {
    error: (issue) =>
      issue.input === undefined
        ? "Project type is required."
        : "Invalid project type.",
  }),
  message: z
    .string({ error: "Message is required." })
    .trim()
    .min(20, "Message must contain at least 20 characters.")
    .max(5000, "Message must contain at most 5000 characters."),
});

export type ProjectRequestInput = z.infer<typeof projectRequestSchema>;
