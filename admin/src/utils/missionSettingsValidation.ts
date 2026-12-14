
import type {
  MissionConfiguration,
  MissionSettingsData,
  MissionValidationErrors,
  MissionValidationResult,
  MissionSettingsPreview,
  MissionPhasePreview,
} from "../types/missionSettings";

// ========================================
// CONFIGURATION LIMITS
// ========================================

export const MISSION_LIMITS = {
  totalDays: 150,

  totalPhases: 5,

  minDailyMinutes: 120,

  maxDailyMinutes: 360,

  minuteInterval: 15,

  minTargetYear: 2026,

  maxTargetYear: 2100,

  maxMissionNameLength: 100,

  maxPhaseNameLength: 100,

  maxPhaseNameMlLength: 200,
} as const;

// ========================================
// VALIDATE DATE
// ========================================

export const isValidMissionDate = (
  value: string
): boolean => {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(
      value
    )
  ) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00.000Z`
  );

  if (
    Number.isNaN(date.getTime())
  ) {
    return false;
  }

  return (
    date.toISOString().slice(0, 10) ===
    value
  );
};

// ========================================
// ADD CALENDAR DAYS
// ========================================

export const addMissionDays = (
  startDate: string,

  days: number
): string => {
  if (
    !isValidMissionDate(startDate) ||
    !Number.isSafeInteger(days)
  ) {
    throw new Error(
      "Invalid mission date"
    );
  }

  const date = new Date(
    `${startDate}T00:00:00.000Z`
  );

  date.setUTCDate(
    date.getUTCDate() + days
  );

  if (
    Number.isNaN(date.getTime())
  ) {
    throw new Error(
      "Invalid mission date range"
    );
  }

  const result =
    date.toISOString().slice(0, 10);

  if (
    !isValidMissionDate(result)
  ) {
    throw new Error(
      "Mission date exceeds supported range"
    );
  }

  return result;
};

// ========================================
// EXTRACT EDITABLE CONFIGURATION
// ========================================

export const extractMissionConfiguration = (
  settings: MissionSettingsData
): MissionConfiguration => ({
  general: {
    ...settings.general,
  },

  study: {
    ...settings.study,
  },

  exam: {
    targetYear:
      settings.exam.targetYear,

    examTypes: [
      ...settings.exam.examTypes,
    ],
  },

  regional: {
    ...settings.regional,
  },

  phases: settings.phases.map(
    (phase) => ({
      ...phase,
    })
  ),
});

// ========================================
// CLONE CONFIGURATION
// ========================================

export const cloneMissionConfiguration = (
  configuration: MissionConfiguration
): MissionConfiguration => ({
  general: {
    ...configuration.general,
  },

  study: {
    ...configuration.study,
  },

  exam: {
    targetYear:
      configuration.exam.targetYear,

    examTypes: [
      ...configuration.exam.examTypes,
    ],
  },

  regional: {
    ...configuration.regional,
  },

  phases:
    configuration.phases.map(
      (phase) => ({
        ...phase,
      })
    ),
});

// ========================================
// NORMALIZE CONFIGURATION
// ========================================

export const normalizeMissionConfiguration = (
  configuration: MissionConfiguration
): MissionConfiguration => {
  const result =
    cloneMissionConfiguration(
      configuration
    );

  result.general.missionName =
    result.general.missionName.trim();

  result.phases =
    result.phases.map((phase) => ({
      ...phase,

      name:
        phase.name.trim(),

      nameMl:
        phase.nameMl.trim(),
    }));

  return result;
};

// ========================================
// VALIDATE MISSION CONFIGURATION
// ========================================

export const validateMissionConfiguration = (
  configuration: MissionConfiguration
): MissionValidationResult => {
  const errors:
    MissionValidationErrors = {};

  const {
    general,
    study,
    exam,
    regional,
    phases,
  } = configuration;

  // ======================================
  // GENERAL SETTINGS
  // ======================================

  const missionName =
    general.missionName.trim();

  if (
    missionName.length < 2 ||
    missionName.length >
      MISSION_LIMITS.maxMissionNameLength
  ) {
    errors["general.missionName"] =
      "Mission name must contain 2–100 characters.";
  }

  if (
    !isValidMissionDate(
      general.startDate
    )
  ) {
    errors["general.startDate"] =
      "Enter a valid mission start date.";
  }

  if (
    general.totalDays !==
    MISSION_LIMITS.totalDays
  ) {
    errors["general.totalDays"] =
      "Mission duration must be 150 days.";
  }

  if (
    !errors["general.startDate"] &&
    !errors["general.totalDays"]
  ) {
    try {
      addMissionDays(
        general.startDate,
        general.totalDays - 1
      );
    } catch {
      errors["general.startDate"] =
        "Invalid mission date range.";
    }
  }

  // ======================================
  // STUDY SETTINGS
  // ======================================

  if (
    !Number.isInteger(
      study.dailyMinutes
    ) ||

    study.dailyMinutes <
      MISSION_LIMITS.minDailyMinutes ||

    study.dailyMinutes >
      MISSION_LIMITS.maxDailyMinutes ||

    study.dailyMinutes %
      MISSION_LIMITS.minuteInterval !== 0
  ) {
    errors["study.dailyMinutes"] =
      "Select a daily target between 2 and 6 hours in 15-minute intervals.";
  }

  // ======================================
  // EXAM SETTINGS
  // ======================================

  if (
    !Number.isInteger(
      exam.targetYear
    ) ||

    exam.targetYear <
      MISSION_LIMITS.minTargetYear ||

    exam.targetYear >
      MISSION_LIMITS.maxTargetYear
  ) {
    errors["exam.targetYear"] =
      "Target year must be between 2026 and 2100.";
  }

  if (
    exam.examTypes.length < 1 ||
    exam.examTypes.length > 2
  ) {
    errors["exam.examTypes"] =
      "Select at least one supported examination.";
  }

  if (
    exam.examTypes.some(
      (examType) =>
        examType !== "CPO" &&
        examType !== "APB"
    )
  ) {
    errors["exam.examTypes"] =
      "Unsupported examination selected.";
  }

  if (
    new Set(exam.examTypes).size !==
    exam.examTypes.length
  ) {
    errors["exam.examTypes"] =
      "Duplicate examination selection.";
  }

  // ======================================
  // REGIONAL SETTINGS
  // ======================================

  if (
    regional.language !== "ml"
  ) {
    errors["regional.language"] =
      "Learning language must be Malayalam.";
  }

  if (
    regional.timezone !==
    "Asia/Kolkata"
  ) {
    errors["regional.timezone"] =
      "Timezone must be Asia/Kolkata.";
  }

  // ======================================
  // PHASE VALIDATION
  // ======================================

  if (
    phases.length !==
    MISSION_LIMITS.totalPhases
  ) {
    errors.phases =
      "Exactly five mission phases are required.";
  }

  let expectedStartDay = 1;

  phases.forEach(
    (phase, index) => {
      const prefix =
        `phases.${index}`;

      if (
        phase.id !== index + 1
      ) {
        errors[`${prefix}.id`] =
          "Invalid phase ID.";
      }

      const name =
        phase.name.trim();

      const nameMl =
        phase.nameMl.trim();

      if (
        name.length < 2 ||
        name.length >
          MISSION_LIMITS.maxPhaseNameLength
      ) {
        errors[`${prefix}.name`] =
          "Phase name must contain 2–100 characters.";
      }

      if (
        nameMl.length < 2 ||
        nameMl.length >
          MISSION_LIMITS.maxPhaseNameMlLength
      ) {
        errors[`${prefix}.nameMl`] =
          "Malayalam name must contain 2–200 characters.";
      }

      if (
        !Number.isInteger(
          phase.startDay
        ) ||

        phase.startDay < 1 ||

        phase.startDay >
          MISSION_LIMITS.totalDays
      ) {
        errors[`${prefix}.startDay`] =
          "Invalid phase start day.";
      }

      if (
        !Number.isInteger(
          phase.endDay
        ) ||

        phase.endDay <
          phase.startDay ||

        phase.endDay >
          MISSION_LIMITS.totalDays
      ) {
        errors[`${prefix}.endDay`] =
          "Invalid phase end day.";
      }

      if (
        phase.startDay !==
        expectedStartDay
      ) {
        errors[`${prefix}.startDay`] =
          `Phase must start on day ${expectedStartDay}.`;
      }

      expectedStartDay =
        phase.endDay + 1;
    }
  );

  if (
    expectedStartDay !==
    MISSION_LIMITS.totalDays + 1
  ) {
    errors.phases =
      "Mission phases must cover all 150 days without gaps or overlaps.";
  }

  return {
    isValid:
      Object.keys(errors).length === 0,

    errors,
  };
};

// ========================================
// CALCULATE MISSION PREVIEW
// ========================================

export const calculateMissionPreview = (
  configuration: MissionConfiguration
): MissionSettingsPreview | null => {
  const validation =
    validateMissionConfiguration(
      configuration
    );

  if (!validation.isValid) {
    return null;
  }

  const {
    general,
    study,
    exam,
    phases,
  } = configuration;

  const totalStudyMinutes =
    general.totalDays *
    study.dailyMinutes;

  const phasePreviews:
    MissionPhasePreview[] =
      phases.map((phase) => {
        const durationDays =
          phase.endDay -
          phase.startDay +
          1;

        const phaseMinutes =
          durationDays *
          study.dailyMinutes;

        return {
          ...phase,

          durationDays,

          startDate:
            addMissionDays(
              general.startDate,
              phase.startDay - 1
            ),

          endDate:
            addMissionDays(
              general.startDate,
              phase.endDay - 1
            ),

          totalStudyMinutes:
            phaseMinutes,

          totalStudyHours:
            Number(
              (phaseMinutes / 60)
                .toFixed(2)
            ),
        };
      });

  return {
    startDate:
      general.startDate,

    endDate:
      addMissionDays(
        general.startDate,
        general.totalDays - 1
      ),

    totalDays:
      general.totalDays,

    dailyMinutes:
      study.dailyMinutes,

    dailyHours:
      study.dailyMinutes / 60,

    totalStudyMinutes,

    totalStudyHours:
      Number(
        (totalStudyMinutes / 60)
          .toFixed(2)
      ),

    totalPhases:
      phases.length,

    examLabel:
      `${exam.examTypes.join(" & ")} ${exam.targetYear}`,

    phases:
      phasePreviews,
  };
};

// ========================================
// DETECT UNSAVED CHANGES
// ========================================

export const hasMissionConfigurationChanged = (
  original: MissionConfiguration,

  current: MissionConfiguration
): boolean => {
  return (
    JSON.stringify(original) !==
    JSON.stringify(current)
  );
};

// ========================================
// FORMAT STUDY DURATION
// ========================================

export const formatStudyDuration = (
  minutes: number
): string => {
  if (
    !Number.isFinite(minutes) ||
    minutes < 0
  ) {
    return "—";
  }

  const hours =
    Math.floor(minutes / 60);

  const remainingMinutes =
    Math.floor(minutes % 60);

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  if (hours === 0) {
    return `${remainingMinutes}m`;
  }

  return `${hours}h ${remainingMinutes}m`;
};
