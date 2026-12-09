
import { z } from "zod";

export const MAX_IMPORT_LESSONS = 50;

export const MAX_IMPORT_BYTES =
  1024 * 1024;

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Invalid slug format"
  );

const referenceUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .url()
  .refine((value) => {
    try {
      const url = new URL(value);

      return (
        ["http:", "https:"].includes(
          url.protocol
        ) &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  }, "Only valid HTTP or HTTPS URLs are allowed");

const sourceSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1)
      .max(300),

    url: referenceUrlSchema.optional(),

    page: z
      .number()
      .int()
      .min(1)
      .optional(),
  })
  .strict();

const contentListSchema = z
  .array(
    z.string().trim().min(1).max(5000)
  )
  .max(100);

export const importLessonSchema = z
  .object({
    subjectSlug: slugSchema,

    topicSlug: slugSchema,

    content: z
      .string()
      .trim()
      .min(
        30,
        "Lesson content must contain at least 30 characters"
      )
      .max(80000),

    shortNotes:
      contentListSchema.default([]),

    keyPoints:
      contentListSchema.default([]),

    importantFacts:
      contentListSchema.default([]),

    sources: z
      .array(sourceSchema)
      .min(
        1,
        "At least one source is required"
      )
      .max(50),

    sourceType: z
      .enum([
        "manual",
        "ai-generated",
        "official",
        "reference",
      ])
      .default("reference"),
  })
  .strict();

// Individual rows are validated separately.
// This allows invalid rows to appear in
// the preview instead of rejecting the file.

export const importDocumentSchema = z
  .object({
    version: z.literal(1),

    lessons: z
      .array(z.unknown())
      .min(1)
      .max(MAX_IMPORT_LESSONS),
  })
  .strict();

export const importPreviewRequestSchema = z
  .object({
    document: importDocumentSchema,
  })
  .strict();

const selectedRowSchema = z
  .object({
    row: z
      .number()
      .int()
      .min(1)
      .max(MAX_IMPORT_LESSONS),

    topicId: z
      .string()
      .regex(/^[a-fA-F0-9]{24}$/),

    expectedUpdatedAt: z
      .string()
      .datetime(),
  })
  .strict();

export const importExecuteRequestSchema = z
  .object({
    document: importDocumentSchema,

    mode: z
      .enum(["skip", "replace"])
      .default("skip"),

    selectedRows: z
      .array(selectedRowSchema)
      .min(1)
      .max(MAX_IMPORT_LESSONS),

    confirmReplace: z
      .boolean()
      .default(false),
  })
  .strict()
  .superRefine((data, context) => {
    const rows = data.selectedRows.map(
      (item) => item.row
    );

    if (
      new Set(rows).size !== rows.length
    ) {
      context.addIssue({
        code: "custom",
        path: ["selectedRows"],
        message:
          "Duplicate selected rows are not allowed",
      });
    }

    if (
      data.mode === "replace" &&
      !data.confirmReplace
    ) {
      context.addIssue({
        code: "custom",
        path: ["confirmReplace"],
        message:
          "Replacement requires explicit confirmation",
      });
    }
  });

export type ImportDocument = z.infer<
  typeof importDocumentSchema
>;

export type ImportExecuteInput = z.infer<
  typeof importExecuteRequestSchema
>;
