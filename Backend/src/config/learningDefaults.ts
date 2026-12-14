
import type {
  LearningConfiguration,
  LearningPreferences,
} from "../types/learningSettings.js";

// ========================================
// SINGLETON KEY
// ========================================

export const LEARNING_SETTINGS_KEY =
  "learning" as const;

// ========================================
// CONFIGURATION LIMITS
// ========================================

export const LEARNING_SETTINGS_LIMITS = {
  minReadingPercentage: 0,

  maxReadingPercentage: 100,

  minReadingSeconds: 0,

  maxReadingSeconds: 3600,

  minAutoSaveInterval: 5,

  maxAutoSaveInterval: 120,

  minIdleTimeout: 15,

  maxIdleTimeout: 300,

  minRevisionInterval: 1,

  maxRevisionInterval: 365,

  minRevisionStages: 1,

  maxRevisionStages: 10,

  minDailyRevisionLimit: 1,

  maxDailyRevisionLimit: 100,
} as const;

// ========================================
// DEFAULT STUDENT PREFERENCES
// ========================================

export function createDefaultLearningPreferences():
  LearningPreferences {
  return {
    language: "ml",

    fontSize: "medium",

    showShortNotes: true,

    showKeyPoints: true,

    showImportantFacts: true,

    showSourceReferences: true,

    continueLearningEnabled: true,
  };
}

// ========================================
// DEFAULT GLOBAL CONFIGURATION
// ========================================

export function createLearningDefaults():
  LearningConfiguration {
  return {
    completion: {
      mode: "manual",

      minimumReadingPercentage: 80,

      minimumReadingSeconds: 60,

      assessmentRequired: false,

      allowReopenCompletedLessons: true,
    },

    reading: {
      autoSaveEnabled: true,

      autoSaveIntervalSeconds: 15,

      resumeLearningEnabled: true,

      readingTimeTrackingEnabled: true,

      idleTimeoutSeconds: 60,
    },

    revision: {
      enabled: true,

      intervals: [1, 3, 7, 14, 30],

      dailyRevisionLimit: 10,

      prioritizeOverdue: true,
    },

    defaults:
      createDefaultLearningPreferences(),
  };
}
