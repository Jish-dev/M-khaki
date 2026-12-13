
import { z } from "zod";

// ========================================
// PASSWORD VALIDATION
// ========================================

const MAX_PASSWORD_BYTES = 72;

const adminPasswordSchema = z
  .string()
  .min(1, "Admin password is required.")
  .refine(
    (value) =>
      Buffer.byteLength(value, "utf8") <=
      MAX_PASSWORD_BYTES,
    {
      message:
        "Password exceeds the maximum supported length.",
    }
  );

const studentPasswordSchema = z
  .string()
  .min(
    12,
    "Password must contain at least 12 characters."
  )
  .refine(
    (value) =>
      Buffer.byteLength(value, "utf8") <=
      MAX_PASSWORD_BYTES,
    {
      message:
        "Password exceeds the maximum supported length.",
    }
  )
  .regex(
    /[A-Z]/,
    "Password must contain an uppercase letter."
  )
  .regex(
    /[a-z]/,
    "Password must contain a lowercase letter."
  )
  .regex(
    /[0-9]/,
    "Password must contain a number."
  )
  .regex(
    /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/,
    "Password must contain a special character."
  );

// ========================================
// UPDATE STUDENT PROFILE
// ========================================

export const updateStudentProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters.")
      .max(100, "Name cannot exceed 100 characters.")
      .optional(),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Enter a valid email address.")
      .max(254, "Email address is too long.")
      .optional(),

    adminPassword: adminPasswordSchema.optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.name === undefined &&
      data.email === undefined
    ) {
      ctx.addIssue({
        code: "custom",
        message:
          "At least one profile field must be provided.",
        path: ["name"],
      });
    }

    if (
      data.email !== undefined &&
      !data.adminPassword
    ) {
      ctx.addIssue({
        code: "custom",
        message:
          "Admin password is required to update the student email.",
        path: ["adminPassword"],
      });
    }
  });

// ========================================
// UPDATE STUDENT ACCOUNT STATUS
// ========================================

export const updateStudentStatusSchema = z
  .object({
    isActive: z.boolean(),

    adminPassword: adminPasswordSchema,
  })
  .strict();

// ========================================
// RESET STUDENT PASSWORD
// ========================================

export const resetStudentPasswordSchema = z
  .object({
    adminPassword: adminPasswordSchema,

    newPassword: studentPasswordSchema,

    confirmPassword: z
      .string()
      .min(1, "Confirm the new password.")
      .refine(
        (value) =>
          Buffer.byteLength(value, "utf8") <=
          MAX_PASSWORD_BYTES,
        {
          message:
            "Password exceeds the maximum supported length.",
        }
      ),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.newPassword !== data.confirmPassword
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Passwords do not match.",
        path: ["confirmPassword"],
      });
    }

    if (
      data.newPassword === data.adminPassword
    ) {
      ctx.addIssue({
        code: "custom",
        message:
          "Student password must differ from the admin password.",
        path: ["newPassword"],
      });
    }
  });

// ========================================
// EXPORTED TYPES
// ========================================

export type UpdateStudentProfileInput =
  z.infer<typeof updateStudentProfileSchema>;

export type UpdateStudentStatusInput =
  z.infer<typeof updateStudentStatusSchema>;

export type ResetStudentPasswordInput =
  z.infer<typeof resetStudentPasswordSchema>;
