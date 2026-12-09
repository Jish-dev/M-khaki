
import mongoose, { Schema } from "mongoose";

// ========================================
// SETTINGS KEY
// ========================================

export const PLATFORM_SETTINGS_KEY =
  "platform" as const;

// ========================================
// BRANDING SCHEMA
// ========================================

const brandingSchema = new Schema(
  {
    applicationName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      default: "MISSION KHAKI",
    },

    tagline: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "The Road to the Uniform",
    },

    taglineMl: {
      type: String,
      trim: true,
      maxlength: 200,
      default:
        "കാക്കിക്കുപ്പായത്തിലേക്കൊരു യാത്ര",
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default:
        "Kerala PSC CPO / APB Preparation Platform",
    },

    establishedYear: {
      type: Number,
      required: true,
      min: 2000,
      max: 2100,
      validate: Number.isInteger,
      default: 2026,
    },
  },
  {
    _id: false,
  }
);

// ========================================
// REGIONAL SETTINGS SCHEMA
// ========================================

const regionalSchema = new Schema(
  {
    interfaceLanguage: {
      type: String,
      enum: ["en"],
      default: "en",
    },

    learningLanguage: {
      type: String,
      enum: ["ml"],
      default: "ml",
    },

    timezone: {
      type: String,
      enum: ["Asia/Kolkata"],
      default: "Asia/Kolkata",
    },

    dateFormat: {
      type: String,
      enum: [
        "DD/MM/YYYY",
        "DD-MM-YYYY",
        "YYYY-MM-DD",
      ],
      default: "DD/MM/YYYY",
    },
  },
  {
    _id: false,
  }
);

// ========================================
// PLATFORM SETTINGS SCHEMA
// ========================================

const platformSettingsSchema = new Schema(
  {
    key: {
      type: String,

      required: true,

      unique: true,

      immutable: true,

      enum: [PLATFORM_SETTINGS_KEY],

      default: PLATFORM_SETTINGS_KEY,
    },

    branding: {
      type: brandingSchema,

      required: true,

      default: () => ({}),
    },

    regional: {
      type: regionalSchema,

      required: true,

      default: () => ({}),
    },

    updatedBy: {
      type: Schema.Types.ObjectId,

      ref: "User",

      default: null,
    },
  },
  {
    timestamps: true,

    optimisticConcurrency: true,
  }
);

// ========================================
// MODEL
// ========================================

const PlatformSettings = mongoose.model(
  "PlatformSettings",
  platformSettingsSchema
);

export default PlatformSettings;
