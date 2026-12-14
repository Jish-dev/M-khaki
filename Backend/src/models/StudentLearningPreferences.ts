
import mongoose, {
  Schema,
  type Types,
} from "mongoose";

import {
  learningPreferencesSchema,
} from "./LearningSettings.js";

import type {
  LearningPreferences,
} from "../types/learningSettings.js";

// ========================================
// DOCUMENT INTERFACE
// ========================================

export interface IStudentLearningPreferences {
  studentId: Types.ObjectId;

  preferences: LearningPreferences;

  version: number;

  createdAt: Date;

  updatedAt: Date;
}

// ========================================
// STUDENT PREFERENCES SCHEMA
// ========================================

const studentLearningPreferencesSchema =
  new Schema<IStudentLearningPreferences>(
    {
      studentId: {
        type: Schema.Types.ObjectId,

        ref: "User",

        required: true,

        unique: true,

        immutable: true,
      },

      preferences: {
        type: learningPreferencesSchema,

        required: true,
      },

      version: {
        type: Number,

        required: true,

        default: 1,

        min: 1,

        max: Number.MAX_SAFE_INTEGER,

        validate: {
          validator: Number.isSafeInteger,

          message:
            "Version must be a safe integer.",
        },
      },
    },
    {
      timestamps: true,

      versionKey: false,

      strict: "throw",

      collection:
        "studentlearningpreferences",
    }
  );

// ========================================
// MODEL EXPORT
// ========================================

const StudentLearningPreferences =
  mongoose.model<IStudentLearningPreferences>(
    "StudentLearningPreferences",
    studentLearningPreferencesSchema
  );

export default StudentLearningPreferences;
