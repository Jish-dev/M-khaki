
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
// LESSON COMPLETION SETTINGS
// ========================================

export interface LessonCompletionSettings {
  mode: LessonCompletionMode;

  minimumReadingPercentage: number;

  minimumReadingSeconds: number;

  assessmentRequired: boolean;

  allowReopenCompletedLessons: boolean;
}

// ========================================
// READING PROGRESS SETTINGS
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
// LEARNING PREFERENCES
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
// GLOBAL CONFIGURATION
// ========================================

export interface LearningConfiguration {
  completion: LessonCompletionSettings;

  reading: ReadingProgressSettings;

  revision: RevisionSettings;

  defaults: LearningPreferences;
}

// ========================================
// DATABASE RESPONSE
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
// API RESPONSE
// ========================================

export interface LearningSettingsResponse {
  success: boolean;

  message?: string;

  data: LearningSettingsData;
}

// ========================================
// UPDATE REQUEST
// ========================================

export interface UpdateLearningSettingsRequest {
  expectedVersion: number;

  configuration: LearningConfiguration;
}

// ========================================
// VALIDATION
// ========================================

export type LearningValidationErrors =
  Record<string, string>;

export interface LearningValidationResult {
  isValid: boolean;

  errors: LearningValidationErrors;
}

// ========================================
// REVISION PREVIEW
// ========================================

export interface RevisionStagePreview {
  stage: number;

  offsetDays: number;

  label: string;
}

// ========================================
// CONFIGURATION PREVIEW
// ========================================

export interface LearningSettingsPreview {
  completionMode: string;

  criteriaEnabled: boolean;

  minimumReadingPercentage: number;

  minimumReadingSeconds: number;

  assessmentRequired: boolean;

  autoSaveEnabled: boolean;

  autoSaveIntervalSeconds: number;

  revisionEnabled: boolean;

  totalRevisionStages: number;

  dailyRevisionLimit: number;

  revisionStages: RevisionStagePreview[];

  defaultFontSize: string;

  learningLanguage: string;

  enabledContentSections: number;
}

// ========================================
// API VALIDATION ERROR
// ========================================

export interface LearningApiFieldError {
  field: string;

  message: string;
}

export interface LearningApiErrorResponse {
  success: false;

  code?: string;

  message?: string;

  errors?: LearningApiFieldError[];
}
