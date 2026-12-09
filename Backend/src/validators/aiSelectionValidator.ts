
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid source ID")
  .transform((value) => value.toLowerCase());

const manualReferenceSchema = z
  .object({
    title: z.string().trim().min(1).max(300),

    url: z
      .string()
      .trim()
      .url()
      .refine((value) => {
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
      }, "Invalid reference URL")
      .optional(),

    page: z.number().int().min(1).optional(),

    excerpt: z.string().trim().min(30).max(12000),
  })
  .strict();

export const aiSelectionSchema = z
  .object({
    topicId: objectIdSchema,

    difficulty: z
      .enum(["beginner", "intermediate", "advanced"])
      .default("beginner"),

    lessonLength: z
      .enum(["short", "standard", "detailed"])
      .default("standard"),

    questionCount: z
      .number()
      .int()
      .min(0)
      .max(20)
      .default(5),

    instructions: z
      .string()
      .trim()
      .max(2000)
      .default(""),

    sourceIds: z
      .array(objectIdSchema)
      .max(5)
      .default([]),

    references: z
      .array(manualReferenceSchema)
      .max(5)
      .default([]),
  })
  .strict()
  .superRefine((data, context) => {
    const total =
      data.sourceIds.length +
      data.references.length;

    if (total < 1 || total > 5) {
      context.addIssue({
        code: "custom",
        path: ["references"],
        message:
          "Select between 1 and 5 references in total.",
      });
    }

    if (
      new Set(data.sourceIds).size !==
      data.sourceIds.length
    ) {
      context.addIssue({
        code: "custom",
        path: ["sourceIds"],
        message: "Duplicate source IDs are not allowed.",
      });
    }
  });

export type AISelectionInput = z.infer<
  typeof aiSelectionSchema
>;
