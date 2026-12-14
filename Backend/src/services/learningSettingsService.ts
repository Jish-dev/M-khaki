
import mongoose from "mongoose";

import LearningSettings from "../models/LearningSettings.js";

import {
  createLearningDefaults,
  LEARNING_SETTINGS_KEY,
} from "../config/learningDefaults.js";

import {
  updateLearningSettingsSchema,
} from "../validators/learningSettingsValidator.js";

import type {
  LearningSettingsData,
} from "../types/learningSettings.js";

// ========================================
// CUSTOM ERROR
// ========================================

export class LearningError extends Error {
  constructor(
    message: string,

    public readonly statusCode: number,

    public readonly code: string
  ) {
    super(message);

    this.name = "LearningError";
  }
}

// ========================================
// DUPLICATE KEY CHECK
// ========================================

export function duplicateKey(
  error: unknown
): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

// ========================================
// INITIALIZE GLOBAL SETTINGS
// ========================================

export async function ensureLearningSettings() {
  await LearningSettings.init();

  const query = {
    key: LEARNING_SETTINGS_KEY,
  };

  const existing =
    await LearningSettings.findOne(query);

  if (existing) {
    return existing;
  }

  try {
    return await LearningSettings.create({
      ...query,

      ...createLearningDefaults(),

      version: 1,

      updatedBy: null,
    });
  } catch (error) {
    if (!duplicateKey(error)) {
      throw error;
    }

    const existingSettings =
      await LearningSettings.findOne(
        query
      );

    if (!existingSettings) {
      throw error;
    }

    return existingSettings;
  }
}

// ========================================
// FORMAT API RESPONSE
// ========================================

export function formatLearningSettings(
  document: Awaited<
    ReturnType<
      typeof ensureLearningSettings
    >
  >
): LearningSettingsData {
  const settings = document.toObject();

  return {
    id: String(settings._id),

    completion: settings.completion,

    reading: settings.reading,

    revision: settings.revision,

    defaults: settings.defaults,

    version: settings.version,

    updatedBy: settings.updatedBy
      ? String(settings.updatedBy)
      : null,

    createdAt:
      settings.createdAt.toISOString(),

    updatedAt:
      settings.updatedAt.toISOString(),
  };
}

// ========================================
// GET GLOBAL SETTINGS
// ========================================

export async function getLearningSettings():
  Promise<LearningSettingsData> {
  const settings =
    await ensureLearningSettings();

  return formatLearningSettings(
    settings
  );
}

// ========================================
// UPDATE GLOBAL SETTINGS
// ========================================

export async function updateLearningSettings(
  input: unknown,

  adminId: string
): Promise<LearningSettingsData> {
  const parsed =
    updateLearningSettingsSchema.safeParse(
      input
    );

  if (!parsed.success) {
    throw new LearningError(
      "Invalid learning configuration",

      400,

      "VALIDATION_ERROR"
    );
  }

  if (
    !mongoose.isObjectIdOrHexString(
      adminId
    )
  ) {
    throw new LearningError(
      "Invalid administrator",

      401,

      "INVALID_ADMIN"
    );
  }

  const {
    configuration,
    expectedVersion,
  } = parsed.data;

  const current =
    await ensureLearningSettings();

  // ======================================
  // VERSION VALIDATION
  // ======================================

  if (
    current.version !== expectedVersion
  ) {
    throw new LearningError(
      "Configuration has changed. Reload the latest settings.",

      409,

      "VERSION_CONFLICT"
    );
  }

  if (
    expectedVersion >=
    Number.MAX_SAFE_INTEGER
  ) {
    throw new LearningError(
      "Configuration version limit reached",

      409,

      "VERSION_LIMIT"
    );
  }

  // ======================================
  // COMPLETE DOCUMENT VALIDATION
  // ======================================

  const candidate =
    new LearningSettings({
      key: LEARNING_SETTINGS_KEY,

      ...configuration,

      version: expectedVersion + 1,

      updatedBy: adminId,
    });

  await candidate.validate();

  // ======================================
  // ATOMIC UPDATE
  // ======================================

  const saved =
    await LearningSettings.findOneAndUpdate(
      {
        _id: current._id,

        key: LEARNING_SETTINGS_KEY,

        version: expectedVersion,
      },

      {
        $set: {
          completion:
            configuration.completion,

          reading:
            configuration.reading,

          revision:
            configuration.revision,

          defaults:
            configuration.defaults,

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

  if (!saved) {
    throw new LearningError(
      "Configuration has changed. Reload the latest settings.",

      409,

      "VERSION_CONFLICT"
    );
  }

  return formatLearningSettings(saved);
}
