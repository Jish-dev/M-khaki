
import { z } from "zod";

// ========================================
// BRANDING VALIDATION
// ========================================

export const brandingSettingsSchema = z
  .object({
    applicationName: z
      .string()
      .trim()
      .min(1, "Application name is required")
      .max(100),

    tagline: z
      .string()
      .trim()
      .max(200),

    taglineMl: z
      .string()
      .trim()
      .max(200),

    description: z
      .string()
      .trim()
      .max(1000),

    establishedYear: z
      .number()
      .int()
      .min(2000)
      .max(2100),
  })
  .strict();

// ========================================
// REGIONAL SETTINGS VALIDATION
// ========================================

export const regionalSettingsSchema = z
  .object({
    interfaceLanguage: z.enum([
      "en",
    ]),

    learningLanguage: z.enum([
      "ml",
    ]),

    timezone: z.enum([
      "Asia/Kolkata",
    ]),

    dateFormat: z.enum([
      "DD/MM/YYYY",
      "DD-MM-YYYY",
      "YYYY-MM-DD",
    ]),
  })
  .strict();

// ========================================
// PARTIAL BRANDING UPDATE
// ========================================

const updateBrandingSchema =
  brandingSettingsSchema
    .partial()
    .refine(
      (data) =>
        Object.keys(data).length > 0,
      {
        message:
          "At least one branding field is required",
      }
    );

// ========================================
// PARTIAL REGIONAL UPDATE
// ========================================

const updateRegionalSchema =
  regionalSettingsSchema
    .partial()
    .refine(
      (data) =>
        Object.keys(data).length > 0,
      {
        message:
          "At least one regional field is required",
      }
    );

// ========================================
// GENERAL SETTINGS UPDATE
// ========================================

export const updateGeneralSettingsSchema = z
  .object({
    branding:
      updateBrandingSchema.optional(),

    regional:
      updateRegionalSchema.optional(),

    expectedVersion: z
      .number()
      .int()
      .nonnegative(),
  })
  .strict()
  .refine(
    (data) =>
      data.branding !== undefined ||
      data.regional !== undefined,
    {
      message:
        "At least one settings section is required",
    }
  );

// ========================================
// TYPES
// ========================================

export type BrandingSettingsInput =
  z.infer<
    typeof brandingSettingsSchema
  >;

export type RegionalSettingsInput =
  z.infer<
    typeof regionalSettingsSchema
  >;

export type UpdateGeneralSettingsInput =
  z.infer<
    typeof updateGeneralSettingsSchema
  >;
