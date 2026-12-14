
import mongoose from "mongoose";

import MissionSettings, {
  type IMissionSettings,
} from "../models/MissionSettings.js";

import {
  MISSION_SETTINGS_KEY,
  createMissionDefaults,
} from "../config/missionDefaults.js";

import {
  updateMissionSettingsSchema,
  type UpdateMissionSettingsInput,
} from "../validators/missionSettingsValidator.js";

import {
  getMissionEndDate,
} from "../utils/missionDate.js";

import type {
  MissionSettingsData,
} from "../types/missionSettings.js";

// ========================================
// SERVICE ERROR
// ========================================

export class MissionSettingsError
  extends Error {
  public readonly statusCode: number;

  public readonly code: string;

  constructor(
    message: string,
    statusCode: number,
    code: string
  ) {
    super(message);

    this.name = "MissionSettingsError";

    this.statusCode = statusCode;

    this.code = code;
  }
}

// ========================================
// HELPERS
// ========================================

const isDuplicateKeyError = (
  error: unknown
): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
};

// ========================================
// FORMAT RESPONSE
// ========================================

const formatMissionSettings = (
  settings: IMissionSettings & {
    _id: mongoose.Types.ObjectId;
  }
): MissionSettingsData => {
  const totalStudyMinutes =
    settings.general.totalDays *
    settings.study.dailyMinutes;

  return {
    id: settings._id.toString(),

    general: {
      missionName:
        settings.general.missionName,

      startDate:
        settings.general.startDate,

      totalDays:
        settings.general.totalDays,
    },

    study: {
      dailyMinutes:
        settings.study.dailyMinutes,
    },

    exam: {
      targetYear:
        settings.exam.targetYear,

      examTypes: [
        ...settings.exam.examTypes,
      ],
    },

    regional: {
      language:
        settings.regional.language,

      timezone:
        settings.regional.timezone,
    },

    phases: settings.phases.map(
      (phase) => ({
        id: phase.id,

        name: phase.name,

        nameMl: phase.nameMl,

        startDay: phase.startDay,

        endDay: phase.endDay,
      })
    ),

    version: settings.version,

    totalStudyMinutes,

    totalStudyHours: Number(
      (totalStudyMinutes / 60)
        .toFixed(2)
    ),

    endDate: getMissionEndDate({
      startDate:
        settings.general.startDate,

      totalDays:
        settings.general.totalDays,
    }),

    updatedBy:
      settings.updatedBy?.toString() ??
      null,

    createdAt:
      settings.createdAt.toISOString(),

    updatedAt:
      settings.updatedAt.toISOString(),
  };
};

// ========================================
// SINGLETON INITIALIZATION
// ========================================

const ensureMissionSettings =
  async () => {
    await MissionSettings.init();

    const existing =
      await MissionSettings.findOne({
        key: MISSION_SETTINGS_KEY,
      });

    if (existing) {
      return existing;
    }

    try {
      const defaults =
        createMissionDefaults();

      return await MissionSettings.create({
        key: MISSION_SETTINGS_KEY,

        ...defaults,

        version: 1,

        updatedBy: null,
      });
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        const settings =
          await MissionSettings.findOne({
            key: MISSION_SETTINGS_KEY,
          });

        if (settings) {
          return settings;
        }
      }

      throw error;
    }
  };

// ========================================
// GET MISSION SETTINGS
// ========================================

export const getMissionSettings =
  async (): Promise<MissionSettingsData> => {
    const settings =
      await ensureMissionSettings();

    return formatMissionSettings(
      settings
    );
  };

// ========================================
// UPDATE MISSION SETTINGS
// ========================================

export const updateMissionSettings =
  async (
    input: UpdateMissionSettingsInput,
    adminId: string
  ): Promise<MissionSettingsData> => {
    const parsed =
      updateMissionSettingsSchema.safeParse(
        input
      );

    if (!parsed.success) {
      throw new MissionSettingsError(
        "Invalid mission configuration",
        400,
        "INVALID_CONFIGURATION"
      );
    }

    if (
      !mongoose.isObjectIdOrHexString(
        adminId
      )
    ) {
      throw new MissionSettingsError(
        "Invalid administrator",
        401,
        "INVALID_ADMIN"
      );
    }

    const {
      expectedVersion,
      configuration,
    } = parsed.data;

    // Validate the calculated end date
    // before persisting configuration.
    try {
      getMissionEndDate({
        startDate:
          configuration.general.startDate,

        totalDays:
          configuration.general.totalDays,
      });
    } catch {
      throw new MissionSettingsError(
        "Invalid mission date range",
        400,
        "INVALID_DATE_RANGE"
      );
    }

    const existing =
      await ensureMissionSettings();

    // ====================================
    // VERSION CONFLICT CHECK
    // ====================================

    if (
      existing.version !==
      expectedVersion
    ) {
      throw new MissionSettingsError(
        "Mission settings were modified. Refresh and try again.",
        409,
        "VERSION_CONFLICT"
      );
    }

    if (
      expectedVersion >=
      Number.MAX_SAFE_INTEGER
    ) {
      throw new MissionSettingsError(
        "Configuration version limit reached",
        409,
        "VERSION_LIMIT_REACHED"
      );
    }

    // ====================================
    // VALIDATE CANDIDATE DOCUMENT
    // ====================================

    const candidate =
      new MissionSettings({
        key: MISSION_SETTINGS_KEY,

        ...configuration,

        version: expectedVersion + 1,

        updatedBy:
          new mongoose.Types.ObjectId(
            adminId
          ),
      });

    await candidate.validate();

    // ====================================
    // ATOMIC CONFIGURATION UPDATE
    // ====================================

    const updated =
      await MissionSettings.findOneAndUpdate(
        {
          _id: existing._id,

          key: MISSION_SETTINGS_KEY,

          version: expectedVersion,
        },

        {
          $set: {
            general:
              configuration.general,

            study:
              configuration.study,

            exam:
              configuration.exam,

            regional:
              configuration.regional,

            phases:
              configuration.phases,

            updatedBy:
              new mongoose.Types.ObjectId(
                adminId
              ),
          },

          $inc: {
            version: 1,
          },
        },

        {
          returnDocument: "after",

          runValidators: true,
        }
      );

    if (!updated) {
      throw new MissionSettingsError(
        "Mission settings were modified. Refresh and try again.",
        409,
        "VERSION_CONFLICT"
      );
    }

    return formatMissionSettings(
      updated
    );
  };
