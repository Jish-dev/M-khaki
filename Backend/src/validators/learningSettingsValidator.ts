
import { z } from "zod";

import {
  LEARNING_SETTINGS_LIMITS as LIMITS,
} from "../config/learningDefaults.js";

// ========================================
// LESSON COMPLETION SCHEMA
// ========================================

export const lessonCompletionSchema = z
  .object({
    mode: z.enum([
      "manual",
      "criteria-based",
    ]),

    minimumReadingPercentage: z
      .number()
      .int()
      .min(LIMITS.minReadingPercentage)
      .max(LIMITS.maxReadingPercentage),

    minimumReadingSeconds: z
      .number()
      .int()
      .min(LIMITS.minReadingSeconds)
      .max(LIMITS.maxReadingSeconds),

    assessmentRequired: z.boolean(),

    allowReopenCompletedLessons:
      z.boolean(),
  })
  .strict();

// ========================================
// READING PROGRESS SCHEMA
// ========================================

export const readingProgressSchema = z
  .object({
    autoSaveEnabled: z.boolean(),

    autoSaveIntervalSeconds: z
      .number()
      .int()
      .min(LIMITS.minAutoSaveInterval)
      .max(LIMITS.maxAutoSaveInterval),

    resumeLearningEnabled: z.boolean(),

    readingTimeTrackingEnabled:
      z.boolean(),

    idleTimeoutSeconds: z
      .number()
      .int()
      .min(LIMITS.minIdleTimeout)
      .max(LIMITS.maxIdleTimeout),
  })
  .strict();

// ========================================
// REVISION INTERVALS
// ========================================

export const revisionIntervalsSchema = z
  .array(
    z
      .number()
      .int()
      .min(LIMITS.minRevisionInterval)
      .max(LIMITS.maxRevisionInterval)
  )
  .min(LIMITS.minRevisionStages)
  .max(LIMITS.maxRevisionStages)
  .superRefine((intervals, ctx) => {
    for (
      let index = 1;
      index < intervals.length;
      index++
    ) {
      if (
        intervals[index] <=
        intervals[index - 1]
      ) {
        ctx.addIssue({
          code: "custom",

          path: [index],

          message:
            "Revision intervals must be unique and strictly increasing.",
        });
      }
    }
  });

// ========================================
// REVISION SETTINGS SCHEMA
// ========================================

export const revisionSettingsSchema = z
  .object({
    enabled: z.boolean(),

    intervals: revisionIntervalsSchema,

    dailyRevisionLimit: z
      .number()
      .int()
      .min(LIMITS.minDailyRevisionLimit)
      .max(LIMITS.maxDailyRevisionLimit),

    prioritizeOverdue: z.boolean(),
  })
  .strict();

// ========================================
// LEARNING PREFERENCES SCHEMA
// ========================================

export const learningPreferencesSchema = z
  .object({
    language: z.literal("ml"),

    fontSize: z.enum([
      "small",
      "medium",
      "large",
      "extra-large",
    ]),

    showShortNotes: z.boolean(),

    showKeyPoints: z.boolean(),

    showImportantFacts: z.boolean(),

    showSourceReferences: z.boolean(),

    continueLearningEnabled:
      z.boolean(),
  })
  .strict();

// ========================================
// GLOBAL LEARNING CONFIGURATION
// ========================================

export const learningConfigurationSchema = z
  .object({
    completion: lessonCompletionSchema,

    reading: readingProgressSchema,

    revision: revisionSettingsSchema,

    defaults: learningPreferencesSchema,
  })
  .strict()
  .superRefine((configuration, ctx) => {
    const {
      completion,
      reading,
    } = configuration;

    // ------------------------------------
    // READING TIME DEPENDENCY
    // ------------------------------------

    if (
      completion.mode === "criteria-based" &&
      completion.minimumReadingSeconds > 0 &&
      !reading.readingTimeTrackingEnabled
    ) {
      ctx.addIssue({
        code: "custom",

        path: [
          "reading",
          "readingTimeTrackingEnabled",
        ],

        message:
          "Reading time tracking must be enabled when minimum reading time is required.",
      });
    }

    // ------------------------------------
    // COMPLETION CRITERIA
    // ------------------------------------

    if (
      completion.mode === "criteria-based" &&
      completion.minimumReadingPercentage === 0 &&
      completion.minimumReadingSeconds === 0 &&
      !completion.assessmentRequired
    ) {
      ctx.addIssue({
        code: "custom",

        path: ["completion", "mode"],

        message:
          "Criteria-based completion requires at least one completion criterion.",
      });
    }

    // ------------------------------------
    // ASSESSMENT DEPENDENCY
    // ------------------------------------

    if (
      completion.mode === "manual" &&
      completion.assessmentRequired
    ) {
      ctx.addIssue({
        code: "custom",

        path: [
          "completion",
          "assessmentRequired",
        ],

        message:
          "Assessment requirements are available only in criteria-based completion mode.",
      });
    }
  });

// ========================================
// UPDATE REQUEST SCHEMA
// ========================================

export const updateLearningSettingsSchema = z
  .object({
    expectedVersion: z
      .number()
      .int()
      .min(1)
      .max(Number.MAX_SAFE_INTEGER),

    configuration:
      learningConfigurationSchema,
  })
  .strict();

// ========================================
// INFERRED TYPES
// ========================================

export type LearningConfigurationInput =
  z.infer<
    typeof learningConfigurationSchema
  >;

export type UpdateLearningSettingsInput =
  z.infer<
    typeof updateLearningSettingsSchema
  >;
