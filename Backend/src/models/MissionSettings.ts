
import mongoose, {
  Schema,
  type HydratedDocument,
  type Types,
} from "mongoose";

import {
  MISSION_SETTINGS_KEY,
  MISSION_SETTINGS_LIMITS,
  createMissionDefaults,
} from "../config/missionDefaults.js";

import {
  missionConfigurationSchema,
  missionDateSchema,
} from "../validators/missionSettingsValidator.js";

import type {
  MissionConfiguration,
  MissionGeneralSettings,
  MissionStudySettings,
  MissionExamSettings,
  MissionRegionalSettings,
  MissionPhase,
} from "../types/missionSettings.js";

// ========================================
// MODEL INTERFACE
// ========================================

export interface IMissionSettings
  extends MissionConfiguration {
  key: typeof MISSION_SETTINGS_KEY;

  version: number;

  updatedBy: Types.ObjectId | null;

  createdAt: Date;

  updatedAt: Date;
}

export type MissionSettingsDocument =
  HydratedDocument<IMissionSettings>;

// ========================================
// GENERAL SETTINGS SCHEMA
// ========================================

const generalSchema =
  new Schema<MissionGeneralSettings>(
    {
      missionName: {
        type: String,

        required: true,

        trim: true,

        minlength: 2,

        maxlength:
          MISSION_SETTINGS_LIMITS
            .maxMissionNameLength,
      },

      startDate: {
        type: String,

        required: true,

        validate: {
          validator: (value: string) =>
            missionDateSchema.safeParse(
              value
            ).success,

          message:
            "Invalid mission start date",
        },
      },

      totalDays: {
        type: Number,

        required: true,

        enum: [
          MISSION_SETTINGS_LIMITS
            .totalDays,
        ],
      },
    },
    {
      _id: false,
    }
  );

// ========================================
// STUDY SETTINGS SCHEMA
// ========================================

const studySchema =
  new Schema<MissionStudySettings>(
    {
      dailyMinutes: {
        type: Number,

        required: true,

        min:
          MISSION_SETTINGS_LIMITS
            .minDailyMinutes,

        max:
          MISSION_SETTINGS_LIMITS
            .maxDailyMinutes,

        validate: {
          validator: (value: number) =>
            Number.isInteger(value) &&
            value % 15 === 0,

          message:
            "Daily study time must be in 15-minute intervals",
        },
      },
    },
    {
      _id: false,
    }
  );

// ========================================
// EXAM SETTINGS SCHEMA
// ========================================

const examSchema =
  new Schema<MissionExamSettings>(
    {
      targetYear: {
        type: Number,

        required: true,

        min:
          MISSION_SETTINGS_LIMITS
            .minTargetYear,

        max:
          MISSION_SETTINGS_LIMITS
            .maxTargetYear,

        validate: {
          validator: Number.isInteger,

          message:
            "Target year must be an integer",
        },
      },

      examTypes: {
        type: [
          {
            type: String,

            enum: ["CPO", "APB"],
          },
        ],

        required: true,

        validate: {
          validator: (
            values: string[]
          ) =>
            Array.isArray(values) &&
            values.length >= 1 &&
            values.length <= 2 &&
            new Set(values).size ===
              values.length,

          message:
            "Select one or two unique exam types",
        },
      },
    },
    {
      _id: false,
    }
  );

// ========================================
// REGIONAL SETTINGS SCHEMA
// ========================================

const regionalSchema =
  new Schema<MissionRegionalSettings>(
    {
      language: {
        type: String,

        required: true,

        enum: ["ml"],

        default: "ml",
      },

      timezone: {
        type: String,

        required: true,

        enum: ["Asia/Kolkata"],

        default: "Asia/Kolkata",
      },
    },
    {
      _id: false,
    }
  );

// ========================================
// PHASE SCHEMA
// ========================================

const phaseSchema =
  new Schema<MissionPhase>(
    {
      id: {
        type: Number,

        required: true,

        min: 1,

        max:
          MISSION_SETTINGS_LIMITS
            .phaseCount,

        validate: Number.isInteger,
      },

      name: {
        type: String,

        required: true,

        trim: true,

        minlength: 2,

        maxlength:
          MISSION_SETTINGS_LIMITS
            .maxPhaseNameLength,
      },

      nameMl: {
        type: String,

        required: true,

        trim: true,

        minlength: 2,

        maxlength:
          MISSION_SETTINGS_LIMITS
            .maxPhaseNameMlLength,
      },

      startDay: {
        type: Number,

        required: true,

        min: 1,

        max:
          MISSION_SETTINGS_LIMITS
            .totalDays,

        validate: Number.isInteger,
      },

      endDay: {
        type: Number,

        required: true,

        min: 1,

        max:
          MISSION_SETTINGS_LIMITS
            .totalDays,

        validate: Number.isInteger,
      },
    },
    {
      _id: false,
    }
  );

// ========================================
// MAIN MISSION SETTINGS SCHEMA
// ========================================

const missionSettingsSchema =
  new Schema<IMissionSettings>(
    {
      key: {
        type: String,

        required: true,

        unique: true,

        immutable: true,

        enum: [MISSION_SETTINGS_KEY],

        default: MISSION_SETTINGS_KEY,
      },

      general: {
        type: generalSchema,

        required: true,

        default: () =>
          createMissionDefaults()
            .general,
      },

      study: {
        type: studySchema,

        required: true,

        default: () =>
          createMissionDefaults()
            .study,
      },

      exam: {
        type: examSchema,

        required: true,

        default: () =>
          createMissionDefaults()
            .exam,
      },

      regional: {
        type: regionalSchema,

        required: true,

        default: () =>
          createMissionDefaults()
            .regional,
      },

      phases: {
        type: [phaseSchema],

        required: true,

        default: () =>
          createMissionDefaults()
            .phases,

        validate: {
          validator: (
            phases: MissionPhase[]
          ) =>
            phases.length ===
            MISSION_SETTINGS_LIMITS
              .phaseCount,

          message:
            "Exactly five mission phases are required",
        },
      },

      version: {
        type: Number,

        required: true,

        default: 1,

        min: 1,

        validate: {
          validator:
            Number.isSafeInteger,

          message:
            "Invalid configuration version",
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

      collection: "missionsettings",

      strict: "throw",
    }
  );

// ========================================
// COMPLETE DOCUMENT VALIDATION
// ========================================


missionSettingsSchema.pre(
  "validate",
  function () {
    const document = this.toObject();

    const configuration = {
      general: document.general,

      study: document.study,

      exam: document.exam,

      regional: document.regional,

      phases: document.phases,
    };

    const result =
      missionConfigurationSchema.safeParse(
        configuration
      );

    if (!result.success) {
      for (
        const issue of result.error.issues
      ) {
        this.invalidate(
          issue.path.join(".") ||
            "configuration",

          issue.message
        );
      }
    }
  }
);


// ========================================
// MODEL EXPORT
// ========================================

const MissionSettings =
  mongoose.model<IMissionSettings>(
    "MissionSettings",
    missionSettingsSchema
  );

export default MissionSettings;
