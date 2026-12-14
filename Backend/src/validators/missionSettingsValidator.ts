
import { z } from "zod";

import {
  MISSION_SETTINGS_LIMITS,
} from "../config/missionDefaults.js";

// ========================================
// DATE VALIDATION
// ========================================

const isValidDate = (
  value: string
): boolean => {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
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

export const missionDateSchema = z
  .string()
  .refine(isValidDate, {
    message:
      "Start date must be a valid YYYY-MM-DD date",
  });

// ========================================
// GENERAL SETTINGS
// ========================================

export const missionGeneralSchema = z
  .object({
    missionName: z
      .string()
      .trim()
      .min(2)
      .max(
        MISSION_SETTINGS_LIMITS
          .maxMissionNameLength
      ),

    startDate: missionDateSchema,

    totalDays: z.literal(
      MISSION_SETTINGS_LIMITS.totalDays
    ),
  })
  .strict();

// ========================================
// STUDY SETTINGS
// ========================================

export const missionStudySchema = z
  .object({
    dailyMinutes: z
      .number()
      .int()
      .min(
        MISSION_SETTINGS_LIMITS
          .minDailyMinutes
      )
      .max(
        MISSION_SETTINGS_LIMITS
          .maxDailyMinutes
      )
      .refine(
        (value) => value % 15 === 0,
        {
          message:
            "Daily study time must be in 15-minute intervals",
        }
      ),
  })
  .strict();

// ========================================
// EXAM SETTINGS
// ========================================

export const missionExamSchema = z
  .object({
    targetYear: z
      .number()
      .int()
      .min(
        MISSION_SETTINGS_LIMITS
          .minTargetYear
      )
      .max(
        MISSION_SETTINGS_LIMITS
          .maxTargetYear
      ),

    examTypes: z
      .array(
        z.enum(["CPO", "APB"])
      )
      .min(
        1,
        "Select at least one examination"
      )
      .max(2)
      .refine(
        (values) =>
          new Set(values).size ===
          values.length,
        {
          message:
            "Duplicate exam types are not allowed",
        }
      ),
  })
  .strict();

// ========================================
// REGIONAL SETTINGS
// ========================================

export const missionRegionalSchema = z
  .object({
    language: z.literal("ml"),

    timezone: z.literal(
      "Asia/Kolkata"
    ),
  })
  .strict();

// ========================================
// PHASE SETTINGS
// ========================================

export const missionPhaseSchema = z
  .object({
    id: z
      .number()
      .int()
      .min(1)
      .max(
        MISSION_SETTINGS_LIMITS.phaseCount
      ),

    name: z
      .string()
      .trim()
      .min(2)
      .max(
        MISSION_SETTINGS_LIMITS
          .maxPhaseNameLength
      ),

    nameMl: z
      .string()
      .trim()
      .min(2)
      .max(
        MISSION_SETTINGS_LIMITS
          .maxPhaseNameMlLength
      ),

    startDay: z
      .number()
      .int()
      .min(1)
      .max(
        MISSION_SETTINGS_LIMITS.totalDays
      ),

    endDay: z
      .number()
      .int()
      .min(1)
      .max(
        MISSION_SETTINGS_LIMITS.totalDays
      ),
  })
  .strict()
  .refine(
    (phase) =>
      phase.endDay >= phase.startDay,
    {
      path: ["endDay"],

      message:
        "Phase end day cannot be before start day",
    }
  );

// ========================================
// COMPLETE PHASE VALIDATION
// ========================================

export const missionPhasesSchema = z
  .array(missionPhaseSchema)
  .length(
    MISSION_SETTINGS_LIMITS.phaseCount
  )
  .superRefine((phases, ctx) => {
    let expectedStartDay = 1;

    phases.forEach((phase, index) => {
      const expectedId = index + 1;

      // Phase IDs must remain sequential.
      if (phase.id !== expectedId) {
        ctx.addIssue({
          code: "custom",

          path: [index, "id"],

          message:
            `Expected phase ID ${expectedId}`,
        });
      }

      // Prevent gaps and overlaps.
      if (
        phase.startDay !==
        expectedStartDay
      ) {
        ctx.addIssue({
          code: "custom",

          path: [index, "startDay"],

          message:
            `Phase must start on day ${expectedStartDay}`,
        });
      }

      expectedStartDay =
        phase.endDay + 1;
    });

    const lastPhase =
      phases[phases.length - 1];

    if (
      lastPhase &&
      lastPhase.endDay !==
        MISSION_SETTINGS_LIMITS.totalDays
    ) {
      ctx.addIssue({
        code: "custom",

        path: [
          phases.length - 1,
          "endDay",
        ],

        message:
          `Final phase must end on day ${MISSION_SETTINGS_LIMITS.totalDays}`,
      });
    }
  });

// ========================================
// COMPLETE CONFIGURATION
// ========================================

export const missionConfigurationSchema =
  z
    .object({
      general: missionGeneralSchema,

      study: missionStudySchema,

      exam: missionExamSchema,

      regional: missionRegionalSchema,

      phases: missionPhasesSchema,
    })
    .strict();

// ========================================
// ADMIN UPDATE VALIDATION
// ========================================

export const updateMissionSettingsSchema =
  z
    .object({
      expectedVersion: z
        .number()
        .int()
        .min(1)
        .max(Number.MAX_SAFE_INTEGER),

      configuration:
        missionConfigurationSchema,
    })
    .strict();

// ========================================
// INFERRED TYPES
// ========================================

export type MissionConfigurationInput =
  z.infer<
    typeof missionConfigurationSchema
  >;

export type UpdateMissionSettingsInput =
  z.infer<
    typeof updateMissionSettingsSchema
  >;
