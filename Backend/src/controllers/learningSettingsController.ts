
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  getLearningSettings,
  updateLearningSettings,
  LearningError,
} from "../services/learningSettingsService.js";

import {
  updateLearningSettingsSchema,
} from "../validators/learningSettingsValidator.js";

// ========================================
// ERROR HANDLER
// ========================================

export function handleLearningError(
  error: unknown,

  res: Response,

  next: NextFunction
) {
  if (error instanceof LearningError) {
    res
      .status(error.statusCode)
      .json({
        success: false,

        code: error.code,

        message: error.message,
      });

    return;
  }

  next(error);
}

// ========================================
// GET LEARNING CONFIGURATION
// ========================================

export async function getLearningConfiguration(
  req: Request,

  res: Response,

  next: NextFunction
) {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({
        success: false,

        code: "ADMIN_ACCESS_REQUIRED",

        message:
          "Administrator access required",
      });

      return;
    }

    const settings =
      await getLearningSettings();

    res.status(200).json({
      success: true,

      data: settings,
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
// UPDATE LEARNING CONFIGURATION
// ========================================

export async function updateLearningConfiguration(
  req: Request,

  res: Response,

  next: NextFunction
) {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({
        success: false,

        code: "ADMIN_ACCESS_REQUIRED",

        message:
          "Administrator access required",
      });

      return;
    }

    const parsed =
      updateLearningSettingsSchema.safeParse(
        req.body
      );

    if (!parsed.success) {
      res.status(400).json({
        success: false,

        code: "VALIDATION_ERROR",

        message:
          "Invalid learning configuration",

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

    const settings =
      await updateLearningSettings(
        parsed.data,

        req.user.id
      );

    res.status(200).json({
      success: true,

      message:
        "Learning configuration updated successfully",

      data: settings,
    });
  } catch (error) {
    handleLearningError(
      error,
      res,
      next
    );
  }
}
