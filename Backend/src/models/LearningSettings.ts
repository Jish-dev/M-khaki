
import mongoose, {
  Schema,
  type HydratedDocument,
  type Types,
} from "mongoose";

import {
  LEARNING_SETTINGS_KEY,
  LEARNING_SETTINGS_LIMITS as LIMITS,
  createLearningDefaults,
} from "../config/learningDefaults.js";

import {
  learningConfigurationSchema,
  revisionIntervalsSchema,
} from "../validators/learningSettingsValidator.js";

import type {
  LearningConfiguration,
  LessonCompletionSettings,
  ReadingProgressSettings,
  RevisionSettings,
  LearningPreferences,
} from "../types/learningSettings.js";

// ========================================
// DOCUMENT INTERFACE
// ========================================

export interface ILearningSettings
  extends LearningConfiguration {
  key: typeof LEARNING_SETTINGS_KEY;

  version: number;

  updatedBy: Types.ObjectId | null;

  createdAt: Date;

  updatedAt: Date;
}

export type LearningSettingsDocument =
  HydratedDocument<ILearningSettings>;

// ========================================
// LESSON COMPLETION SCHEMA
// ========================================

const lessonCompletionSchema =
  new Schema<LessonCompletionSettings>(
    {
      mode: {
        type: String,

        enum: [
          "manual",
          "criteria-based",
        ],

        required: true,

        default: "manual",
      },

      minimumReadingPercentage: {
        type: Number,

        required: true,

        min: LIMITS.minReadingPercentage,

        max: LIMITS.maxReadingPercentage,

        default: 80,
      },

      minimumReadingSeconds: {
        type: Number,

        required: true,

        min: LIMITS.minReadingSeconds,

        max: LIMITS.maxReadingSeconds,

        default: 60,
      },

      assessmentRequired: {
        type: Boolean,

        required: true,

        default: false,
      },

      allowReopenCompletedLessons: {
        type: Boolean,

        required: true,

        default: true,
      },
    },
    {
      _id: false,

      strict: "throw",
    }
  );

// ========================================
// READING PROGRESS SCHEMA
// ========================================

const readingProgressSchema =
  new Schema<ReadingProgressSettings>(
    {
      autoSaveEnabled: {
        type: Boolean,

        required: true,

        default: true,
      },

      autoSaveIntervalSeconds: {
        type: Number,

        required: true,

        min: LIMITS.minAutoSaveInterval,

        max: LIMITS.maxAutoSaveInterval,

        default: 15,
      },

      resumeLearningEnabled: {
        type: Boolean,

        required: true,

        default: true,
      },

      readingTimeTrackingEnabled: {
        type: Boolean,

        required: true,

        default: true,
      },

      idleTimeoutSeconds: {
        type: Number,

        required: true,

        min: LIMITS.minIdleTimeout,

        max: LIMITS.maxIdleTimeout,

        default: 60,
      },
    },
    {
      _id: false,

      strict: "throw",
    }
  );

// ========================================
// REVISION SETTINGS SCHEMA
// ========================================

const revisionSettingsSchema =
  new Schema<RevisionSettings>(
    {
      enabled: {
        type: Boolean,

        required: true,

        default: true,
      },

      intervals: {
        type: [Number],

        required: true,

        default: () => [
          1,
          3,
          7,
          14,
          30,
        ],

        validate: {
          validator: (value: number[]) =>
            revisionIntervalsSchema
              .safeParse(value)
              .success,

          message:
            "Invalid revision intervals.",
        },
      },

      dailyRevisionLimit: {
        type: Number,

        required: true,

        min: LIMITS.minDailyRevisionLimit,

        max: LIMITS.maxDailyRevisionLimit,

        default: 10,
      },

      prioritizeOverdue: {
        type: Boolean,

        required: true,

        default: true,
      },
    },
    {
      _id: false,

      strict: "throw",
    }
  );

// ========================================
// REUSABLE LEARNING PREFERENCES SCHEMA
// ========================================

export const learningPreferencesSchema =
  new Schema<LearningPreferences>(
    {
      language: {
        type: String,

        enum: ["ml"],

        required: true,

        default: "ml",
      },

      fontSize: {
        type: String,

        enum: [
          "small",
          "medium",
          "large",
          "extra-large",
        ],

        required: true,

        default: "medium",
      },

      showShortNotes: {
        type: Boolean,

        required: true,

        default: true,
      },

      showKeyPoints: {
        type: Boolean,

        required: true,

        default: true,
      },

      showImportantFacts: {
        type: Boolean,

        required: true,

        default: true,
      },

      showSourceReferences: {
        type: Boolean,

        required: true,

        default: true,
      },

      continueLearningEnabled: {
        type: Boolean,

        required: true,

        default: true,
      },
    },
    {
      _id: false,

      strict: "throw",
    }
  );

// ========================================
// GLOBAL LEARNING SETTINGS SCHEMA
// ========================================

const learningSettingsSchema =
  new Schema<ILearningSettings>(
    {
      key: {
        type: String,

        enum: [LEARNING_SETTINGS_KEY],

        required: true,

        unique: true,

        immutable: true,

        default: LEARNING_SETTINGS_KEY,
      },

      completion: {
        type: lessonCompletionSchema,

        required: true,

        default: () =>
          createLearningDefaults()
            .completion,
      },

      reading: {
        type: readingProgressSchema,

        required: true,

        default: () =>
          createLearningDefaults()
            .reading,
      },

      revision: {
        type: revisionSettingsSchema,

        required: true,

        default: () =>
          createLearningDefaults()
            .revision,
      },

      defaults: {
        type: learningPreferencesSchema,

        required: true,

        default: () =>
          createLearningDefaults()
            .defaults,
      },

      version: {
        type: Number,

        required: true,

        default: 1,

        min: 1,

        max: Number.MAX_SAFE_INTEGER,

        validate: {
          validator: Number.isSafeInteger,

          message:
            "Version must be a safe integer.",
        },
      },

      updatedBy: {
        type: Schema.Types.ObjectId,

        ref: "User",

        default: null,
      },
    },
    {
      timestamps: true,

      versionKey: false,

      strict: "throw",

      collection: "learningsettings",
    }
  );

// ========================================
// COMPLETE DOCUMENT VALIDATION
// ========================================

learningSettingsSchema.pre(
  "validate",
  function () {
    const document = this.toObject();

    const configuration = {
      completion: document.completion,

      reading: document.reading,

      revision: document.revision,

      defaults: document.defaults,
    };

    const result =
      learningConfigurationSchema.safeParse(
        configuration
      );

    if (!result.success) {
      for (const issue of result.error.issues) {
        const path =
          issue.path.join(".") ||
          "configuration";

        this.invalidate(
          path,
          issue.message
        );
      }
    }
  }
);

// ========================================
// MODEL EXPORT
// ========================================

const LearningSettings =
  mongoose.model<ILearningSettings>(
    "LearningSettings",
    learningSettingsSchema
  );

export default LearningSettings;
