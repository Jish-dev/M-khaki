
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  updateGeneralSettingsSchema,
} from "../validators/platformSettingsValidator.js";

import {
  getGeneralSettings,
  updateGeneralSettings,
  SettingsServiceError,
} from "../services/platformSettingsService.js";

// ========================================
// GET GENERAL SETTINGS
// ========================================

export async function getAdminGeneralSettings(
  _req: Request,

  res: Response,

  next: NextFunction
) {
  try {
    const settings =
      await getGeneralSettings();

    res.status(200).json({
      success: true,

      data: settings,
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// UPDATE GENERAL SETTINGS
// ========================================

export async function updateAdminGeneralSettings(
  req: Request,

  res: Response,

  next: NextFunction
) {
  try {
    // Authentication safety check.

    if (!req.user) {
      res.status(401).json({
        success: false,

        message:
          "Authentication required",
      });

      return;
    }

    // Validate request body.

    const parsed =
      updateGeneralSettingsSchema.safeParse(
        req.body
      );

    if (!parsed.success) {
      res.status(400).json({
        success: false,

        message:
          "Invalid settings configuration.",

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

    // Update platform settings.

    const settings =
      await updateGeneralSettings(
        parsed.data,

        req.user.id
      );

    res.status(200).json({
      success: true,

      message:
        "General settings updated successfully.",

      data: settings,
    });
  } catch (error) {
    if (
      error instanceof
      SettingsServiceError
    ) {
      res.status(
        error.statusCode
      ).json({
        success: false,

        message: error.message,
      });

      return;
    }

    next(error);
  }
}
