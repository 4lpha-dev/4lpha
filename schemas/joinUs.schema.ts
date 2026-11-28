// import { z } from "zod";

// export const positions = [
//    "UI/UX Designer",
//     "Graphic Designer",
//     "WordPress Developer",
//     "PHP Laravel Developer",
//     "Flutter Developer",
//     "Frontend Developer (React)",
//     "Account Manager",
//     "Customer Success / Support",
//     "Office Assistant / Secretary",
//     "Node.js Developer",
//     "Full Stack Developer",
//     "Tester / QA",
//     "Other",
// ] as const;

// export const joinUs = z.object({
//     name: z
//         .string({ error: "Name is required." })
//         .trim()
//         .min(2, "Name must contain at least 2 characters.")
//         .max(100, "Name must contain at most 100 characters."),
//     email: z
//         .string({ error: "Email is required." })
//         .trim()
//         .toLowerCase()
//         .email("Invalid email address.")
//         .max(254, "Email must contain at most 254 characters."),
//     phone: z
//         .string({ error: "Phone is required." })
//         .trim()
//         .regex(/^\+[1-9]\d{1,14}$/, "Enter a valid international phone number.")
//         .max(20, "Phone must contain at most 20 characters."),

//     positions: z.enum(positions, {
//         error: (issue) =>
//             issue.input === undefined
//                 ? "positions is required."
//                 : "Invalid positions.",
//     }),

//     yearsOfExp: z.int({ error: "Years of experiance is required." }),

//     city: z.string({ error: "City is required." })
//         .trim()
//         .min(2, "City must contain at least 2 characters.")
//         .max(50, "City must contain at most 50 characters."),
    
//     expectedSalary: z.number({ error: "Expected Salary is required." }),

//     graduationYear: z.int({ error: "Graduation Year is required." }),

//     startImmediately : z.boolean({ error: "Start Immediately is required." }),
// });

// export type ProjectRequestInput = z.infer<typeof joinUs>;


// =========================================================
import { z } from "zod";

export const positions = [
  "UI/UX-Designer",
  "Graphic-Designer",
  "WordPress-Developer",
  "PHP-Laravel-Developer",
  "Flutter-Developer",
  "Frontend-Developer-(React)",
  "Account-Manager",
  "Customer-Success/Support",
  "Office-Assistant/Secretary",
  "Node.js-Developer",
  "Full-Stack-Developer",
  "Tester/QA",
  "Other",
] as const;

export const joinUs = z
  .object({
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

    // CHANGED: the form allows selecting several positions, so this is now an array
    positions: z
      .array(z.enum(positions), {
        error: "Positions are required.",
      })
      .min(1, "Select at least one position."),

    // NEW: only used when "Other" is selected
    otherPosition: z
      .string()
      .trim()
      .max(100, "Other position must contain at most 100 characters.")
      .optional(),

    yearsOfExp: z
      .int({ error: "Years of experience is required." })
      .min(0, "Years of experience cannot be negative.")
      .max(60, "Years of experience is too high."),

    city: z
      .string({ error: "City is required." })
      .trim()
      .min(2, "City must contain at least 2 characters.")
      .max(50, "City must contain at most 50 characters."),

    expectedSalary: z
      .number({ error: "Expected Salary is required." })
      .min(0, "Expected Salary cannot be negative."),

    graduationYear: z
      .int({ error: "Graduation Year is required." })
      .min(1970, "Enter a valid graduation year.")
      .max(2100, "Enter a valid graduation year."),

    startImmediately: z.boolean({ error: "Start Immediately is required." }),
    cv: z.object({
      publicId: z
        .string()
        .regex(
          /^(?:4lpha\/cvs\/)?[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(pdf|doc|docx)$/i,
        ),
      uploadTicket: z.string().regex(/^\d+\.[a-f0-9]{64}$/),
    }),
  })
  .refine(
    (data) =>
      !data.positions.includes("Other") ||
      (data.otherPosition && data.otherPosition.length >= 2),
    {
      path: ["otherPosition"],
      message: "Please specify the other position.",
    },
  );

export type JoinUsInput = z.infer<typeof joinUs>;