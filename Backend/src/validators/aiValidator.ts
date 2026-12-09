import { z } from "zod";

const referenceSchema = z.object({
  title: z.string().trim().min(1).max(300),

  url: z.string()
    .trim()
    .url()
    .refine((value) => {
      try {
        const url = new URL(value);

        return ["http:", "https:"].includes(
          url.protocol
        );
      } catch {
        return false;
      }
    }, "Only HTTP and HTTPS URLs are allowed.")
    .optional(),

  page: z.number().int().min(1).optional(),

  excerpt: z.string()
    .trim()
    .min(30)
    .max(12000),
}).strict();

// ========================================
// GENERATION REQUEST
// ========================================

export const aiGenerationSchema = z.object({
  topicId: z.string().regex(
    /^[a-fA-F0-9]{24}$/,
    "Invalid topic ID."
  ),

  difficulty: z.enum([
    "beginner",
    "intermediate",
    "advanced",
  ]).default("beginner"),

  lessonLength: z.enum([
    "short",
    "standard",
    "detailed",
  ]).default("standard"),

  questionCount: z.number()
    .int()
    .min(0)
    .max(20)
    .default(5),

  instructions: z.string()
    .trim()
    .max(2000)
    .default(""),

  references: z.array(referenceSchema)
    .min(1, "At least one source is required.")
    .max(5),
}).strict();

// ========================================
// AI RESPONSE VALIDATION
// ========================================

const textItem = z.string()
  .trim()
  .min(1)
  .max(5000);

const sourceId = z.string()
  .regex(/^S[1-5]$/);

const questionSchema = z.object({
  question: textItem,

  options: z.tuple([
    textItem,
    textItem,
    textItem,
    textItem,
  ]),

  correctAnswer: z.number()
    .int()
    .min(0)
    .max(3),

  explanation: textItem,

  sourceIds: z.array(sourceId)
    .min(1)
    .max(5),
}).strict().superRefine((question, ctx) => {
  const normalizedOptions = question.options.map(
    (option) => option.trim().toLowerCase()
  );

  if (new Set(normalizedOptions).size !== 4) {
    ctx.addIssue({
      code: "custom",
      path: ["options"],
      message: "Question options must be unique.",
    });
  }
});

export const aiGeneratedContentSchema = z.object({
  content: z.string()
    .trim()
    .min(100)
    .max(80000),

  shortNotes: z.array(textItem)
    .min(1)
    .max(30),

  keyPoints: z.array(textItem)
    .min(1)
    .max(30),

  importantFacts: z.array(textItem)
    .min(1)
    .max(30),

  modelQuestions: z.array(questionSchema)
    .max(20),

  sourceIds: z.array(sourceId)
    .min(1)
    .max(5),

  reviewWarnings: z.array(textItem)
    .max(20),
}).strict();