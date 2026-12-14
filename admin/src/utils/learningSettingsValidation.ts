
import type {
  LearningConfiguration,
  LearningSettingsData,
  LearningValidationErrors,
  LearningValidationResult,
  LearningSettingsPreview,
  ReadingFontSize,
} from "../types/learningSettings";

// ========================================
// VALIDATION LIMITS
// ========================================

export const LEARNING_LIMITS = {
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
// FONT SIZE OPTIONS
// ========================================

export const READING_FONT_SIZES:
  readonly ReadingFontSize[] = [
    "small",

    "medium",

    "large",

    "extra-large",
  ];

export const FONT_SIZE_LABELS:
  Record<ReadingFontSize, string> = {
    small: "Small",

    medium: "Medium",

    large: "Large",

    "extra-large": "Extra Large",
  };

// ========================================
// INTEGER RANGE VALIDATION
// ========================================

function isIntegerInRange(
  value: number,

  minimum: number,

  maximum: number
): boolean {
  return (
    Number.isInteger(value) &&
    value >= minimum &&
    value <= maximum
  );
}

// ========================================
// EXTRACT CONFIGURATION
// ========================================

export function extractLearningConfiguration(
  settings: LearningSettingsData
): LearningConfiguration {
  return {
    completion: {
      ...settings.completion,
    },

    reading: {
      ...settings.reading,
    },

    revision: {
      ...settings.revision,

      intervals: [
        ...settings.revision.intervals,
      ],
    },

    defaults: {
      ...settings.defaults,
    },
  };
}

// ========================================
// CLONE CONFIGURATION
// ========================================

export function cloneLearningConfiguration(
  configuration: LearningConfiguration
): LearningConfiguration {
  return {
    completion: {
      ...configuration.completion,
    },

    reading: {
      ...configuration.reading,
    },

    revision: {
      ...configuration.revision,

      intervals: [
        ...configuration.revision.intervals,
      ],
    },

    defaults: {
      ...configuration.defaults,
    },
  };
}

// ========================================
// BOOLEAN VALIDATION
// ========================================

function validateBoolean(
  value: unknown,

  field: string,

  errors: LearningValidationErrors
) {
  if (typeof value !== "boolean") {
    errors[field] =
      "A valid boolean value is required.";
  }
}

// ========================================
// VALIDATE LEARNING CONFIGURATION
// ========================================

export function validateLearningConfiguration(
  configuration: LearningConfiguration
): LearningValidationResult {
  const errors:
    LearningValidationErrors = {};

  const {
    completion,

    reading,

    revision,

    defaults,
  } = configuration;

  // ======================================
  // LESSON COMPLETION MODE
  // ======================================

  if (
    completion.mode !== "manual" &&
    completion.mode !== "criteria-based"
  ) {
    errors["completion.mode"] =
      "Select a valid completion mode.";
  }

  // ======================================
  // MINIMUM READING PERCENTAGE
  // ======================================

  if (
    !isIntegerInRange(
      completion.minimumReadingPercentage,

      LEARNING_LIMITS.minReadingPercentage,

      LEARNING_LIMITS.maxReadingPercentage
    )
  ) {
    errors[
      "completion.minimumReadingPercentage"
    ] =
      "Reading percentage must be between 0 and 100.";
  }

  // ======================================
  // MINIMUM READING TIME
  // ======================================

  if (
    !isIntegerInRange(
      completion.minimumReadingSeconds,

      LEARNING_LIMITS.minReadingSeconds,

      LEARNING_LIMITS.maxReadingSeconds
    )
  ) {
    errors[
      "completion.minimumReadingSeconds"
    ] =
      "Reading time must be between 0 and 3600 seconds.";
  }

  validateBoolean(
    completion.assessmentRequired,

    "completion.assessmentRequired",

    errors
  );

  validateBoolean(
    completion.allowReopenCompletedLessons,

    "completion.allowReopenCompletedLessons",

    errors
  );

  // ======================================
  // READING SETTINGS
  // ======================================

  validateBoolean(
    reading.autoSaveEnabled,

    "reading.autoSaveEnabled",

    errors
  );

  validateBoolean(
    reading.resumeLearningEnabled,

    "reading.resumeLearningEnabled",

    errors
  );

  validateBoolean(
    reading.readingTimeTrackingEnabled,

    "reading.readingTimeTrackingEnabled",

    errors
  );

  if (
    !isIntegerInRange(
      reading.autoSaveIntervalSeconds,

      LEARNING_LIMITS.minAutoSaveInterval,

      LEARNING_LIMITS.maxAutoSaveInterval
    )
  ) {
    errors[
      "reading.autoSaveIntervalSeconds"
    ] =
      "Auto-save interval must be between 5 and 120 seconds.";
  }

  if (
    !isIntegerInRange(
      reading.idleTimeoutSeconds,

      LEARNING_LIMITS.minIdleTimeout,

      LEARNING_LIMITS.maxIdleTimeout
    )
  ) {
    errors[
      "reading.idleTimeoutSeconds"
    ] =
      "Idle timeout must be between 15 and 300 seconds.";
  }

  // ======================================
  // REVISION SETTINGS
  // ======================================

  validateBoolean(
    revision.enabled,

    "revision.enabled",

    errors
  );

  validateBoolean(
    revision.prioritizeOverdue,

    "revision.prioritizeOverdue",

    errors
  );

  if (
    !isIntegerInRange(
      revision.dailyRevisionLimit,

      LEARNING_LIMITS.minDailyRevisionLimit,

      LEARNING_LIMITS.maxDailyRevisionLimit
    )
  ) {
    errors[
      "revision.dailyRevisionLimit"
    ] =
      "Daily revision limit must be between 1 and 100.";
  }

  // ======================================
  // REVISION INTERVALS
  // ======================================

  if (
    revision.intervals.length <
      LEARNING_LIMITS.minRevisionStages ||
    revision.intervals.length >
      LEARNING_LIMITS.maxRevisionStages
  ) {
    errors["revision.intervals"] =
      "Configure between 1 and 10 revision stages.";
  }

  revision.intervals.forEach(
    (interval, index) => {
      const field =
        `revision.intervals.${index}`;

      if (
        !isIntegerInRange(
          interval,

          LEARNING_LIMITS.minRevisionInterval,

          LEARNING_LIMITS.maxRevisionInterval
        )
      ) {
        errors[field] =
          "Revision interval must be between 1 and 365 days.";

        return;
      }

      if (
        index > 0 &&
        interval <=
          revision.intervals[index - 1]
      ) {
        errors[field] =
          "Each revision interval must be greater than the previous interval.";
      }
    }
  );

  // ======================================
  // LEARNING PREFERENCES
  // ======================================

  if (defaults.language !== "ml") {
    errors["defaults.language"] =
      "Malayalam is the supported learning language.";
  }

  if (
    !READING_FONT_SIZES.includes(
      defaults.fontSize
    )
  ) {
    errors["defaults.fontSize"] =
      "Select a valid reading font size.";
  }

  validateBoolean(
    defaults.showShortNotes,

    "defaults.showShortNotes",

    errors
  );

  validateBoolean(
    defaults.showKeyPoints,

    "defaults.showKeyPoints",

    errors
  );

  validateBoolean(
    defaults.showImportantFacts,

    "defaults.showImportantFacts",

    errors
  );

  validateBoolean(
    defaults.showSourceReferences,

    "defaults.showSourceReferences",

    errors
  );

  validateBoolean(
    defaults.continueLearningEnabled,

    "defaults.continueLearningEnabled",

    errors
  );

  // ======================================
  // CROSS-FIELD VALIDATION
  // ======================================

  if (
    completion.mode === "criteria-based" &&
    completion.minimumReadingSeconds > 0 &&
    !reading.readingTimeTrackingEnabled
  ) {
    errors[
      "reading.readingTimeTrackingEnabled"
    ] =
      "Reading time tracking must be enabled when minimum reading time is required.";
  }

  if (
    completion.mode === "criteria-based" &&
    completion.minimumReadingPercentage === 0 &&
    completion.minimumReadingSeconds === 0 &&
    !completion.assessmentRequired
  ) {
    errors["completion.mode"] =
      "Criteria-based completion requires at least one completion criterion.";
  }

  if (
    completion.mode === "manual" &&
    completion.assessmentRequired
  ) {
    errors[
      "completion.assessmentRequired"
    ] =
      "Assessment requirements are available only in criteria-based mode.";
  }

  // ======================================
  // RESULT
  // ======================================

  return {
    isValid:
      Object.keys(errors).length === 0,

    errors,
  };
}

// ========================================
// CONFIGURATION CHANGE DETECTION
// ========================================

export function hasLearningConfigurationChanged(
  original: LearningConfiguration,

  current: LearningConfiguration
): boolean {
  return (
    JSON.stringify(original) !==
    JSON.stringify(current)
  );
}

// ========================================
// FORMAT READING DURATION
// ========================================

export function formatReadingDuration(
  seconds: number
): string {
  if (
    !Number.isFinite(seconds) ||
    seconds < 0
  ) {
    return "—";
  }

  const totalSeconds =
    Math.floor(seconds);

  const hours =
    Math.floor(totalSeconds / 3600);

  const minutes =
    Math.floor(
      (totalSeconds % 3600) / 60
    );

  const remainingSeconds =
    totalSeconds % 60;

  const parts: string[] = [];

  if (hours > 0) {
    parts.push(`${hours}h`);
  }

  if (minutes > 0) {
    parts.push(`${minutes}m`);
  }

  if (
    remainingSeconds > 0 ||
    parts.length === 0
  ) {
    parts.push(
      `${remainingSeconds}s`
    );
  }

  return parts.join(" ");
}

// ========================================
// GENERATE CONFIGURATION PREVIEW
// ========================================

export function calculateLearningPreview(
  configuration: LearningConfiguration
): LearningSettingsPreview | null {
  const validation =
    validateLearningConfiguration(
      configuration
    );

  if (!validation.isValid) {
    return null;
  }

  const {
    completion,

    reading,

    revision,

    defaults,
  } = configuration;

  const criteriaEnabled =
    completion.mode === "criteria-based";

  const revisionStages =
    revision.enabled
      ? revision.intervals.map(
          (days, index) => ({
            stage: index + 1,

            offsetDays: days,

            label:
              days === 1
                ? "After 1 day"
                : `After ${days} days`,
          })
        )
      : [];

  const enabledContentSections = [
    defaults.showShortNotes,

    defaults.showKeyPoints,

    defaults.showImportantFacts,

    defaults.showSourceReferences,
  ].filter(Boolean).length;

  return {
    completionMode:
      criteriaEnabled
        ? "Criteria-based"
        : "Manual",

    criteriaEnabled,

    minimumReadingPercentage:
      completion.minimumReadingPercentage,

    minimumReadingSeconds:
      completion.minimumReadingSeconds,

    assessmentRequired:
      criteriaEnabled &&
      completion.assessmentRequired,

    autoSaveEnabled:
      reading.autoSaveEnabled,

    autoSaveIntervalSeconds:
      reading.autoSaveIntervalSeconds,

    revisionEnabled:
      revision.enabled,

    totalRevisionStages:
      revisionStages.length,

    dailyRevisionLimit:
      revision.dailyRevisionLimit,

    revisionStages,

    defaultFontSize:
      FONT_SIZE_LABELS[
        defaults.fontSize
      ],

    learningLanguage:
      "Malayalam",

    enabledContentSections,
  };
}
