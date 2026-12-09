
import mongoose from "mongoose";

import PlatformSettings, {
  PLATFORM_SETTINGS_KEY,
} from "../models/PlatformSettings.js";

import type {
  UpdateGeneralSettingsInput,
} from "../validators/platformSettingsValidator.js";

// ========================================
// CUSTOM ERROR
// ========================================

export class SettingsServiceError extends Error {
  constructor(
    message: string,

    public readonly statusCode: number
  ) {
    super(message);

    this.name = "SettingsServiceError";
  }
}

// ========================================
// INITIALIZE SETTINGS
// ========================================

export async function initializePlatformSettings() {
  await PlatformSettings.init();

  const existingSettings =
    await PlatformSettings.findOne({
      key: PLATFORM_SETTINGS_KEY,
    });

  if (existingSettings) {
    return existingSettings;
  }

  try {
    return await PlatformSettings.create({
      key: PLATFORM_SETTINGS_KEY,
    });
  } catch (error) {
    // Handle simultaneous initialization requests.

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      const settings =
        await PlatformSettings.findOne({
          key: PLATFORM_SETTINGS_KEY,
        });

      if (settings) {
        return settings;
      }
    }

    throw error;
  }
}

// ========================================
// FORMAT SETTINGS RESPONSE
// ========================================

type SettingsDocument = Awaited<
  ReturnType<
    typeof initializePlatformSettings
  >
>;

function formatSettings(
  settings: SettingsDocument
) {
  return {
    id: String(settings._id),

    branding: {
      applicationName:
        settings.branding.applicationName,

      tagline:
        settings.branding.tagline,

      taglineMl:
        settings.branding.taglineMl,

      description:
        settings.branding.description,

      establishedYear:
        settings.branding.establishedYear,
    },

    regional: {
      interfaceLanguage:
        settings.regional.interfaceLanguage,

      learningLanguage:
        settings.regional.learningLanguage,

      timezone:
        settings.regional.timezone,

      dateFormat:
        settings.regional.dateFormat,
    },

    version: settings.__v ?? 0,

    updatedBy: settings.updatedBy
      ? String(settings.updatedBy)
      : null,

    createdAt: settings.createdAt,

    updatedAt: settings.updatedAt,
  };
}

// ========================================
// GET GENERAL SETTINGS
// ========================================

export async function getGeneralSettings() {
  const settings =
    await initializePlatformSettings();

  return formatSettings(settings);
}

// ========================================
// UPDATE GENERAL SETTINGS
// ========================================

export async function updateGeneralSettings(
  input: UpdateGeneralSettingsInput,

  adminId: string
) {
  if (
    !mongoose.isObjectIdOrHexString(
      adminId
    )
  ) {
    throw new SettingsServiceError(
      "Invalid administrator account.",

      401
    );
  }

  await initializePlatformSettings();

  // Only validated fields are included.

  const updates: Record<
    string,
    unknown
  > = {
    updatedBy:
      new mongoose.Types.ObjectId(
        adminId
      ),
  };

  // Branding updates

  if (input.branding) {
    for (
      const [key, value] of Object.entries(
        input.branding
      )
    ) {
      if (value !== undefined) {
        updates[`branding.${key}`] =
          value;
      }
    }
  }

  // Regional updates

  if (input.regional) {
    for (
      const [key, value] of Object.entries(
        input.regional
      )
    ) {
      if (value !== undefined) {
        updates[`regional.${key}`] =
          value;
      }
    }
  }

  // Atomic update with version protection.

  const updatedSettings =
    await PlatformSettings.findOneAndUpdate(
      {
        key: PLATFORM_SETTINGS_KEY,

        __v: input.expectedVersion,
      },

      {
        $set: updates,

        $inc: {
          __v: 1,
        },
      },

      {
        returnDocument: "after",

        runValidators: true,
      }
    );

  if (!updatedSettings) {
    throw new SettingsServiceError(
      "Settings have changed. Refresh the page and try again.",

      409
    );
  }

  return formatSettings(
    updatedSettings
  );
}


// ========================================
// PUBLIC PLATFORM CONFIGURATION
// ========================================

export async function getPublicPlatformConfig() {
  const settings =
    await initializePlatformSettings();

  return {
    branding: {
      applicationName:
        settings.branding.applicationName,

      tagline:
        settings.branding.tagline,

      taglineMl:
        settings.branding.taglineMl,

      description:
        settings.branding.description,

      establishedYear:
        settings.branding.establishedYear,
    },

    regional: {
      interfaceLanguage:
        settings.regional.interfaceLanguage,

      learningLanguage:
        settings.regional.learningLanguage,

      timezone:
        settings.regional.timezone,

      dateFormat:
        settings.regional.dateFormat,
    },

    updatedAt: settings.updatedAt,
  };
}
