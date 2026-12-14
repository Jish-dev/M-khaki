
import {
  STUDY_CONFIG,
} from "./studyConfig.js";

import type {
  MissionConfiguration,
} from "../types/missionSettings.js";

// ========================================
// CONFIGURATION CONSTANTS
// ========================================

export const MISSION_SETTINGS_KEY =
  "mission" as const;

export const MISSION_SETTINGS_LIMITS = {
  totalDays: 150,

  phaseCount: 5,

  minDailyMinutes: 120,

  maxDailyMinutes: 360,

  minTargetYear: 2026,

  maxTargetYear: 2100,

  maxMissionNameLength: 100,

  maxPhaseNameLength: 100,

  maxPhaseNameMlLength: 200,
} as const;

// ========================================
// DEFAULT CONFIGURATION
// ========================================

export const createMissionDefaults =
  (): MissionConfiguration => {
    return {
      general: {
        missionName:
          STUDY_CONFIG.missionName,

        startDate:
          STUDY_CONFIG.startDate,

        totalDays:
          STUDY_CONFIG.totalDays,
      },

      study: {
        dailyMinutes:
          STUDY_CONFIG.dailyMinutes,
      },

      exam: {
        targetYear:
          STUDY_CONFIG.targetYear,

        examTypes: [
          ...STUDY_CONFIG.examTypes,
        ],
      },

      regional: {
        language:
          STUDY_CONFIG.language,

        timezone: "Asia/Kolkata",
      },

      phases: STUDY_CONFIG.phases.map(
        (phase) => ({
          id: phase.id,

          name: phase.name,

          nameMl: phase.nameMl,

          startDay: phase.startDay,

          endDay: phase.endDay,
        })
      ),
    };
  };
