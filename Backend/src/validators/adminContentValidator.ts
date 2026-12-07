import { z } from "zod";

// ========================================
// COMMON VALIDATION
// ========================================

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(150)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Invalid slug format"
  );

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID");

const colorSchema = z
  .string()
  .regex(/^#[a-fA-F0-9]{6}$/, "Invalid hex color");

const difficultySchema = z.enum([
  "beginner",
  "intermediate",
  "advanced",
]);

const prioritySchema = z.enum([
  "low",
  "medium",
  "high",
]);

const examTypeSchema = z.enum([
  "CPO",
  "APB",
]);

const sourceTypeSchema = z.enum([
  "manual",
  "ai-generated",
  "official",
  "reference",
]);

// ========================================
// SUBJECT VALIDATION
// ========================================

export const createSubjectSchema = z
  .object({
    name: z.string().trim().min(2).max(150),

    nameMl: z.string().trim().min(1).max(200),

    slug: slugSchema,

    description: z.string().trim().max(5000)
      .default(""),

    icon: z.string().trim().min(1).max(100)
      .default("BookOpen"),

    color: colorSchema.default("#C3B091"),

    priority: prioritySchema.default("medium"),

    order: z.number().int().min(0).max(10000)
      .default(0),

    isActive: z.boolean().default(true),
  })
  .strict();

// Existing slug remains immutable.

export const updateSubjectSchema = z
  .object({
    name: z.string().trim().min(2).max(150)
      .optional(),

    nameMl: z.string().trim().min(1).max(200)
      .optional(),

    description: z.string().trim().max(5000)
      .optional(),

    icon: z.string().trim().min(1).max(100)
      .optional(),

    color: colorSchema.optional(),

    priority: prioritySchema.optional(),

    order: z.number().int().min(0).max(10000)
      .optional(),

    isActive: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "No subject fields provided"
  );

// ========================================
// TOPIC VALIDATION
// ========================================

export const createTopicSchema = z
  .object({
    subject: objectIdSchema,

    title: z.string().trim().min(1).max(300),

    titleMl: z.string().trim().min(1).max(300),

    slug: slugSchema,

    description: z.string().trim().max(5000)
      .default(""),

    difficulty: difficultySchema
      .default("beginner"),

    estimatedMinutes: z.number()
      .int()
      .min(1)
      .max(600)
      .default(30),

    examTypes: z.array(examTypeSchema)
      .min(1)
      .max(2)
      .refine(
        (values) =>
          new Set(values).size === values.length,
        "Duplicate exam types"
      )
      .default(["CPO", "APB"]),

    order: z.number().int().min(0).max(10000)
      .default(0),
  })
  .strict();

// Preserve existing subject and slug references.

export const updateTopicSchema = z
  .object({
    title: z.string().trim().min(1).max(300)
      .optional(),

    titleMl: z.string().trim().min(1).max(300)
      .optional(),

    description: z.string().trim().max(5000)
      .optional(),

    difficulty: difficultySchema.optional(),

    estimatedMinutes: z.number()
      .int()
      .min(1)
      .max(600)
      .optional(),

    examTypes: z.array(examTypeSchema)
      .min(1)
      .max(2)
      .refine(
        (values) =>
          new Set(values).size === values.length,
        "Duplicate exam types"
      )
      .optional(),

    order: z.number().int().min(0).max(10000)
      .optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "No topic fields provided"
  );

// ========================================
// SOURCE VALIDATION
// ========================================

const sourceSchema = z
  .object({
    title: z.string().trim().min(1).max(300),

    url: z.string()
      .trim()
      .max(2000)
      .url()
      .refine(
        (value) => /^https?:\/\//i.test(value),
        "Only HTTP and HTTPS URLs are allowed"
      )
      .optional(),

    page: z.number().int().min(1).optional(),
  })
  .strict();

const studyListSchema = z.array(
  z.string().trim().min(1).max(5000)
).max(100);

// ========================================
// LESSON CONTENT VALIDATION
// ========================================

export const updateLessonSchema = z
  .object({
    content: z.string().trim().max(200000)
      .optional(),

    description: z.string().trim().max(5000)
      .optional(),

    shortNotes: studyListSchema.optional(),

    keyPoints: studyListSchema.optional(),

    importantFacts: studyListSchema.optional(),

    sources: z.array(sourceSchema)
      .max(50)
      .optional(),

    sourceType: sourceTypeSchema.optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "No lesson content provided"
  );

// ========================================
// VERIFICATION VALIDATION
// ========================================

export const verificationSchema = z
  .object({
    verificationStatus: z.enum([
      "pending",
      "verified",
      "rejected",
    ]),
  })
  .strict();

// ========================================
// TOPIC FILTER VALIDATION
// ========================================

export const topicFilterSchema = z.object({
  subject: objectIdSchema.optional(),

  status: z.enum([
    "draft",
    "published",
  ]).optional(),

  verificationStatus: z.enum([
    "pending",
    "verified",
    "rejected",
  ]).optional(),

  difficulty: difficultySchema.optional(),

  search: z.string().trim().max(100)
    .optional(),

  page: z.coerce.number()
    .int()
    .min(1)
    .max(100000)
    .default(1),

  limit: z.coerce.number()
    .int()
    .min(1)
    .max(100)
    .default(20),

  examType: z.enum(["CPO", "APB"]).optional(),
});