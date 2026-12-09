import { z } from "zod";

// ========================================
// SHARED PASSWORD VALIDATION
// ========================================

const currentPasswordSchema = z
  .string()
  .min(1, "Current password is required.")
  .refine(
    (value) =>
      Buffer.byteLength(value, "utf8") <= 72,
    "Password exceeds the maximum supported length."
  );

// ========================================
// NEW PASSWORD VALIDATION
// ========================================

const newPasswordSchema = z
  .string()
  .min(
    12,
    "New password must contain at least 12 characters."
  )
  .refine(
    (value) =>
      Buffer.byteLength(value, "utf8") <= 72,
    "Password must not exceed 72 bytes."
  )
  .regex(
    /[A-Z]/,
    "Password must contain at least one uppercase letter."
  )
  .regex(
    /[a-z]/,
    "Password must contain at least one lowercase letter."
  )
  .regex(
    /[0-9]/,
    "Password must contain at least one number."
  )
  .regex(
    /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/,
    "Password must contain at least one special character."
  );

// ========================================
// UPDATE ADMIN PROFILE
// ========================================

export const updateAdminProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(
        2,
        "Name must contain at least 2 characters."
      )
      .max(100)
      .optional(),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Enter a valid email address.")
      .max(254)
      .optional(),

    currentPassword:
      currentPasswordSchema.optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.name !== undefined ||
      data.email !== undefined,
    {
      message:
        "Provide at least one profile field.",
    }
  );

// ========================================
// CHANGE ADMIN PASSWORD
// ========================================

export const changeAdminPasswordSchema = z
  .object({
    currentPassword: currentPasswordSchema,

    newPassword: newPasswordSchema,

    confirmPassword: z
      .string()
      .min(
        1,
        "Please confirm your new password."
      )
      .refine(
        (value) =>
          Buffer.byteLength(value, "utf8") <= 72,
        "Password exceeds the maximum supported length."
      ),
  })
  .strict()
  .superRefine((data, ctx) => {
    // ----------------------------------------
    // CONFIRM PASSWORD MATCH
    // ----------------------------------------

    if (
      data.newPassword !== data.confirmPassword
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message:
          "New password and confirm password do not match.",
      });
    }

    // ----------------------------------------
    // PREVENT CURRENT PASSWORD REUSE
    // ----------------------------------------

    if (
      data.currentPassword === data.newPassword
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["newPassword"],
        message:
          "New password must be different from your current password.",
      });
    }
  });

// ========================================
// EXPORTED TYPES
// ========================================

export type UpdateAdminProfileInput = z.infer<
  typeof updateAdminProfileSchema
>;

export type ChangeAdminPasswordInput = z.infer<
  typeof changeAdminPasswordSchema
>;