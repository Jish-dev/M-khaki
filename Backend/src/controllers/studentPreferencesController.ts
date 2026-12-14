
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  getStudentPreferences,
  updateStudentPreferences,
} from "../services/studentPreferencesService.js";

import {
  getStudentLearningPolicy,
} from "../services/learningPolicyService.js";

import {
  LearningError,
} from "../services/learningSettingsService.js";

import {
  handleLearningError,
} from "./learningSettingsController.js";

import {
  updateStudentPreferencesSchema,
} from "../validators/studentPreferencesValidator.js";

// ========================================
// AUTHENTICATED STUDENT ID
// ========================================

function getAuthenticatedStudentId(
  req: Request
): string {
  if (!req.user) {
    throw new LearningError(
      "Authentication required",

      401,

      "AUTHENTICATION_REQUIRED"
    );
  }

  if (req.user.role !== "student") {
    throw new LearningError(
      "Student access required",

      403,

      "STUDENT_ACCESS_REQUIRED"
    );
  }

  return req.user.id;
}

// ========================================
// GET STUDENT PREFERENCES
// ========================================

export async function getPreferences(
  req: Request,

  res: Response,

  next: NextFunction
) {
  try {
    const studentId =
      getAuthenticatedStudentId(req);

    const document =
      await getStudentPreferences(
        studentId
      );

    res.status(200).json({
      success: true,

      data: {
        preferences:
          document.toObject().preferences,

        version:
          document.version,
      },
    });
  } catch (error) {
    handleLearningError(
      error,
      res,
      next
    );
  }
}

// ========================================
// UPDATE STUDENT PREFERENCES
// ========================================

export async function updatePreferences(
  req: Request,

  res: Response,

  next: NextFunction
) {
  try {
    const studentId =
      getAuthenticatedStudentId(req);

    const parsed =
      updateStudentPreferencesSchema.safeParse(
        req.body
      );

    if (!parsed.success) {
      res.status(400).json({
        success: false,

        code: "VALIDATION_ERROR",

        message:
          "Invalid learning preferences",

        errors:
          parsed.error.issues.map(
            (issue) => ({
              field:
                issue.path.join("."),

              message:
                issue.message,
            })
          ),
      });

      return;
    }

    const document =
      await updateStudentPreferences(
        studentId,

        parsed.data
      );

    res.status(200).json({
      success: true,

      message:
        "Learning preferences updated successfully",

      data: {
        preferences:
          document.toObject().preferences,

        version:
          document.version,
      },
    });
  } catch (error) {
    handleLearningError(
      error,
      res,
      next
    );
  }
}

// ========================================
// GET EFFECTIVE LEARNING POLICY
// ========================================

export async function getPolicy(
  req: Request,

  res: Response,

  next: NextFunction
) {
  try {
    const studentId =
      getAuthenticatedStudentId(req);

    const policy =
      await getStudentLearningPolicy(
        studentId
      );

    res.status(200).json({
      success: true,

      data: policy,
    });
  } catch (error) {
    handleLearningError(
      error,
      res,
      next
    );
  }
}
