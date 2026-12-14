
export type LessonCompletionMode =
  | "manual"
  | "criteria-based";

export type LearningLanguage = "ml";

export type ReadingFontSize =
  | "small"
  | "medium"
  | "large"
  | "extra-large";

// ========================================
// LESSON COMPLETION
// ========================================

export interface LessonCompletionSettings {
  mode: LessonCompletionMode;

  minimumReadingPercentage: number;

  minimumReadingSeconds: number;

  assessmentRequired: boolean;

  allowReopenCompletedLessons: boolean;
}

// ========================================
// READING PROGRESS
// ========================================

export interface ReadingProgressSettings {
  autoSaveEnabled: boolean;

  autoSaveIntervalSeconds: number;

  resumeLearningEnabled: boolean;

  readingTimeTrackingEnabled: boolean;

  idleTimeoutSeconds: number;
}

// ========================================
// REVISION SETTINGS
// ========================================

export interface RevisionSettings {
  enabled: boolean;

  intervals: number[];

  dailyRevisionLimit: number;

  prioritizeOverdue: boolean;
}

// ========================================
// STUDENT LEARNING PREFERENCES
// ========================================

export interface LearningPreferences {
  language: LearningLanguage;

  fontSize: ReadingFontSize;

  showShortNotes: boolean;

  showKeyPoints: boolean;

  showImportantFacts: boolean;

  showSourceReferences: boolean;

  continueLearningEnabled: boolean;
}

// ========================================
// GLOBAL LEARNING CONFIGURATION
// ========================================

export interface LearningConfiguration {
  completion: LessonCompletionSettings;

  reading: ReadingProgressSettings;

  revision: RevisionSettings;

  defaults: LearningPreferences;
}

// ========================================
// API RESPONSE
// ========================================

export interface LearningSettingsData
  extends LearningConfiguration {
  id: string;

  version: number;

  updatedBy: string | null;

  createdAt: string;

  updatedAt: string;
}

// ========================================
// UPDATE REQUEST
// ========================================

export interface UpdateLearningSettingsRequest {
  expectedVersion: number;

  configuration: LearningConfiguration;
}
