
import { z } from "zod";

import {
  SOURCE_TYPES,
  SOURCE_LANGUAGES,
  SOURCE_STATUSES,
  SOURCE_VERIFICATION_STATUSES,
} from "../models/Source.js";

// ========================================
// COMMON VALIDATORS
// ========================================

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID.");

const urlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => {
    if (!value) return true;

    try {
      const url = new URL(value);

      return (
        ["http:", "https:"].includes(url.protocol) &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  }, "Enter a valid HTTP or HTTPS URL.");

const pageSchema = z
  .number()
  .int()
  .min(1)
  .max(100000)
  .nullable();

const tagsSchema = z
  .array(
    z.string().trim().min(1).max(50)
  )
  .max(20)
  .transform((tags) => [
    ...new Set(tags.map((tag) => tag.toLowerCase())),
  ]);

// ========================================
// SOURCE FIELDS
// ========================================

const sourceFields = {
  title: z.string().trim().min(2).max(300),

  titleMl: z.string().trim().max(300),

  sourceType: z.enum(SOURCE_TYPES),

  language: z.enum(SOURCE_LANGUAGES),

  subject: objectIdSchema.nullable(),

  author: z.string().trim().max(200),

  publisher: z.string().trim().max(200),

  edition: z.string().trim().max(100),

  publicationYear: z
    .number()
    .int()
    .min(1000)
    .max(2100)
    .nullable(),

  url: urlSchema,

  pageFrom: pageSchema,

  pageTo: pageSchema,

  description: z.string().trim().max(5000),

  excerpt: z.string().trim().min(30).max(50000),

  tags: tagsSchema,
};

// ========================================
// CREATE SOURCE
// ========================================

export const createSourceSchema = z
  .object({
    title: sourceFields.title,
    titleMl: sourceFields.titleMl.default(""),

    sourceType: sourceFields.sourceType,
    language: sourceFields.language.default("ml"),

    subject: sourceFields.subject.default(null),

    author: sourceFields.author.default(""),
    publisher: sourceFields.publisher.default(""),
    edition: sourceFields.edition.default(""),

    publicationYear:
      sourceFields.publicationYear.default(null),

    url: sourceFields.url.default(""),

    pageFrom: sourceFields.pageFrom.default(null),
    pageTo: sourceFields.pageTo.default(null),

    description: sourceFields.description.default(""),

    excerpt: sourceFields.excerpt,

    tags: sourceFields.tags.default([]),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.pageTo !== null &&
      (
        data.pageFrom === null ||
        data.pageTo < data.pageFrom
      )
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["pageTo"],
        message: "Invalid page range.",
      });
    }
  });

// ========================================
// UPDATE SOURCE
// ========================================

export const updateSourceSchema = z
  .object(sourceFields)
  .partial()
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Provide at least one field to update."
  );

// ========================================
// VERIFICATION
// ========================================

export const verifySourceSchema = z
  .object({
    verificationStatus: z.enum(
      SOURCE_VERIFICATION_STATUSES
    ),

    verificationNotes: z
      .string()
      .trim()
      .max(2000)
      .default(""),

    confirmed: z.boolean().default(false),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.verificationStatus === "verified" &&
      !data.confirmed
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmed"],
        message: "Manual verification is required.",
      });
    }

    if (
      data.verificationStatus === "rejected" &&
      !data.verificationNotes
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["verificationNotes"],
        message: "Provide a rejection reason.",
      });
    }
  });

// ========================================
// ARCHIVE / RESTORE
// ========================================

export const sourceStatusSchema = z
  .object({
    status: z.enum(SOURCE_STATUSES),
  })
  .strict();

// ========================================
// LIST FILTERS
// ========================================

export const sourceFilterSchema = z.object({
  search: z.string().trim().max(100).optional(),

  subject: z
    .union([objectIdSchema, z.literal("general")])
    .optional(),

  sourceType: z.enum(SOURCE_TYPES).optional(),

  language: z.enum(SOURCE_LANGUAGES).optional(),

  verificationStatus: z
    .enum(SOURCE_VERIFICATION_STATUSES)
    .optional(),

  status: z.enum(SOURCE_STATUSES).optional(),

  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(20),
});

// ========================================
// AI SOURCE SELECTION
// ========================================

export const aiSourceSelectionSchema = z
  .object({
    sourceIds: z
      .array(objectIdSchema)
      .min(1)
      .max(5)
      .refine(
        (ids) =>
          new Set(
            ids.map((id) => id.toLowerCase())
          ).size === ids.length,
        "Duplicate sources are not allowed."
      ),
  })
  .strict();
