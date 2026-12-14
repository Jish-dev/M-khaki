
import mongoose from "mongoose";

import StudentLearningPreferences from "../models/StudentLearningPreferences.js";

import {
  duplicateKey,
  ensureLearningSettings,
  LearningError,
} from "./learningSettingsService.js";

import {
  updateStudentPreferencesSchema,
} from "../validators/studentPreferencesValidator.js";

// ========================================
// VALIDATE STUDENT ID
// ========================================

function getStudentObjectId(
  authenticatedStudentId: string
) {
  if (
    !mongoose.isObjectIdOrHexString(
      authenticatedStudentId
    )
  ) {
    throw new LearningError(
      "Invalid student identity",

      401,

      "INVALID_STUDENT"
    );
  }

  return new mongoose.Types.ObjectId(
    authenticatedStudentId
  );
}

// ========================================
// GET OR INITIALIZE PREFERENCES
// ========================================

export async function getStudentPreferences(
  authenticatedStudentId: string
) {
  const studentId =
    getStudentObjectId(
      authenticatedStudentId
    );

  await StudentLearningPreferences.init();

  const existing =
    await StudentLearningPreferences.findOne(
      {
        studentId,
      }
    );

  if (existing) {
    return existing;
  }

  // ======================================
  // INHERIT GLOBAL DEFAULTS
  // ======================================

  const settings =
    await ensureLearningSettings();

  const defaults =
    settings.toObject().defaults;

  try {
    return await StudentLearningPreferences.create(
      {
        studentId,

        preferences: defaults,

        version: 1,
      }
    );
  } catch (error) {
    if (!duplicateKey(error)) {
      throw error;
    }

    const existingPreferences =
      await StudentLearningPreferences.findOne(
        {
          studentId,
        }
      );

    if (!existingPreferences) {
      throw error;
    }

    return existingPreferences;
  }
}

// ========================================
// UPDATE INDIVIDUAL PREFERENCES
// ========================================

export async function updateStudentPreferences(
  authenticatedStudentId: string,

  input: unknown
) {
  const studentId =
    getStudentObjectId(
      authenticatedStudentId
    );

  const parsed =
    updateStudentPreferencesSchema.safeParse(
      input
    );

  if (!parsed.success) {
    throw new LearningError(
      "Invalid learning preferences",

      400,

      "VALIDATION_ERROR"
    );
  }

  const {
    expectedVersion,
    preferences,
  } = parsed.data;

  const current =
    await getStudentPreferences(
      authenticatedStudentId
    );

  if (
    current.version !== expectedVersion
  ) {
    throw new LearningError(
      "Preferences have changed. Reload and try again.",

      409,

      "VERSION_CONFLICT"
    );
  }

  if (
    expectedVersion >=
    Number.MAX_SAFE_INTEGER
  ) {
    throw new LearningError(
      "Preference version limit reached",

      409,

      "VERSION_LIMIT"
    );
  }

  // ======================================
  // STUDENT-SPECIFIC ATOMIC UPDATE
  // ======================================

  const saved =
    await StudentLearningPreferences.findOneAndUpdate(
      {
        studentId,

        version: expectedVersion,
      },

      {
        $set: {
          preferences,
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
      "Preferences have changed. Reload and try again.",

      409,

      "VERSION_CONFLICT"
    );
  }

  return saved;
}
