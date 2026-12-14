
import {
  STUDY_CONFIG,
} from "../config/studyConfig.js";

import {
  MISSION_SETTINGS_LIMITS,
} from "../config/missionDefaults.js";

import {
  missionPhasesSchema,
} from "../validators/missionSettingsValidator.js";

import {
  getMissionCalendar,
  getMissionDateForDay,
} from "./missionDate.js";

import {
  isValidDailyStudyTarget,
} from "./studyDuration.js";

import type {
  MissionPhase,
} from "../types/missionSettings.js";

import type {
  MissionPhaseConfig,
  MissionPhaseSchedule,
  MissionPhaseOverview,
  MissionPhaseStatus,
} from "../types/missionPhase.js";

// ========================================
// DEFAULT PHASE CONFIGURATION
// ========================================

const DEFAULT_PHASE_CONFIG:
  MissionPhaseConfig = {
    startDate:
      STUDY_CONFIG.startDate,

    totalDays:
      STUDY_CONFIG.totalDays,

    dailyMinutes:
      STUDY_CONFIG.dailyMinutes,

    phases:
      STUDY_CONFIG.phases,
  };

// ========================================
// VALIDATE MISSION PHASES
// ========================================

export const validateMissionPhases = (
  phases: readonly MissionPhase[]
): MissionPhase[] => {
  const result =
    missionPhasesSchema.safeParse(
      phases
    );

  if (!result.success) {
    const message =
      result.error.issues
        .map(
          (issue) =>
            `${issue.path.join(".")}: ${issue.message}`
        )
        .join("; ");

    throw new Error(
      `Invalid mission phases: ${message}`
    );
  }

  return result.data;
};

// ========================================
// GET PHASE BY MISSION DAY
// ========================================

export const getPhaseByDay = (
  day: number,

  phases: readonly MissionPhase[] =
    STUDY_CONFIG.phases
): MissionPhase | null => {
  if (
    !Number.isInteger(day) ||
    day < 1 ||
    day >
      MISSION_SETTINGS_LIMITS.totalDays
  ) {
    return null;
  }

  return (
    phases.find(
      (phase) =>
        day >= phase.startDay &&
        day <= phase.endDay
    ) ?? null
  );
};

// ========================================
// GET PHASE BY ID
// ========================================

export const getPhaseById = (
  phaseId: number,

  phases: readonly MissionPhase[] =
    STUDY_CONFIG.phases
): MissionPhase | null => {
  if (!Number.isInteger(phaseId)) {
    return null;
  }

  return (
    phases.find(
      (phase) =>
        phase.id === phaseId
    ) ?? null
  );
};

// ========================================
// CALCULATE PHASE DURATION
// ========================================

export const getPhaseDuration = (
  phase: MissionPhase
): number => {
  if (
    !Number.isInteger(phase.startDay) ||
    !Number.isInteger(phase.endDay) ||
    phase.startDay < 1 ||
    phase.endDay < phase.startDay ||
    phase.endDay >
      MISSION_SETTINGS_LIMITS.totalDays
  ) {
    throw new Error(
      "Invalid mission phase range"
    );
  }

  return (
    phase.endDay -
    phase.startDay +
    1
  );
};

// ========================================
// BUILD COMPLETE PHASE SCHEDULE
// ========================================

export const getMissionPhaseSchedule = (
  config: MissionPhaseConfig =
    DEFAULT_PHASE_CONFIG,

  date: Date = new Date()
): MissionPhaseSchedule[] => {
  // ======================================
  // VALIDATE CONFIGURATION
  // ======================================

  if (
    config.totalDays !==
    MISSION_SETTINGS_LIMITS.totalDays
  ) {
    throw new Error(
      "Mission duration must be 150 days"
    );
  }

  if (
    !isValidDailyStudyTarget(
      config.dailyMinutes
    )
  ) {
    throw new Error(
      "Invalid daily study target"
    );
  }

  const phases =
    validateMissionPhases(
      config.phases
    );

  const calendarConfig = {
    startDate: config.startDate,

    totalDays: config.totalDays,
  };

  const calendar =
    getMissionCalendar(
      date,
      calendarConfig
    );

  // ======================================
  // GENERATE PHASE SCHEDULE
  // ======================================

  return phases.map((phase) => {
    const durationDays =
      getPhaseDuration(phase);

    const startDate =
      getMissionDateForDay(
        phase.startDay,
        calendarConfig
      );

    const endDate =
      getMissionDateForDay(
        phase.endDay,
        calendarConfig
      );

    const totalStudyMinutes =
      durationDays *
      config.dailyMinutes;

    const totalStudyHours =
      Number(
        (totalStudyMinutes / 60)
          .toFixed(2)
      );

    // Calendar days elapsed.
    // This is not learning completion.

    const elapsedDays =
      Math.min(
        Math.max(
          calendar.missionDay -
            phase.startDay,
          0
        ),
        durationDays
      );

    const remainingDays =
      durationDays - elapsedDays;

    const calendarPercentage =
      Math.round(
        (elapsedDays /
          durationDays) *
          100
      );

    const status:
      MissionPhaseStatus =
        calendar.missionDay <
        phase.startDay
          ? "upcoming"
          : calendar.missionDay >
              phase.endDay
            ? "ended"
            : "active";

    return {
      ...phase,

      durationDays,

      startDate,

      endDate,

      totalStudyMinutes,

      totalStudyHours,

      elapsedDays,

      remainingDays,

      calendarPercentage,

      status,
    };
  });
};

// ========================================
// GET PHASE OVERVIEW
// ========================================

export const getMissionPhaseOverview = (
  config: MissionPhaseConfig =
    DEFAULT_PHASE_CONFIG,

  date: Date = new Date()
): MissionPhaseOverview => {
  const phases =
    getMissionPhaseSchedule(
      config,
      date
    );

  const totalDays =
    phases.reduce(
      (total, phase) =>
        total + phase.durationDays,
      0
    );

  const totalStudyMinutes =
    phases.reduce(
      (total, phase) =>
        total +
        phase.totalStudyMinutes,
      0
    );

  const currentPhase =
    phases.find(
      (phase) =>
        phase.status === "active"
    ) ?? null;

  return {
    totalPhases: phases.length,

    totalDays,

    totalStudyMinutes,

    totalStudyHours: Number(
      (totalStudyMinutes / 60)
        .toFixed(2)
    ),

    currentPhase,

    phases,
  };
};
