
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  updateMissionSettingsSchema,
} from "../validators/missionSettingsValidator.js";

import {
  getMissionSettings,
  updateMissionSettings,
  MissionSettingsError,
} from "../services/missionSettingsService.js";

// ========================================
// GET MISSION CONFIGURATION
// GET /api/v1/admin/settings/mission
// ========================================

export const getMissionConfiguration =
  async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const settings =
        await getMissionSettings();

      res.status(200).json({
        success: true,

        data: settings,
      });
    } catch (error) {
      next(error);
    }
  };

// ========================================
// UPDATE MISSION CONFIGURATION
// PATCH /api/v1/admin/settings/mission
// ========================================

export const updateMissionConfiguration =
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // ==================================
      // ADMIN VALIDATION
      // ==================================

      if (
        !req.user ||
        req.user.role !== "admin"
      ) {
        res.status(403).json({
          success: false,

          code: "ADMIN_ACCESS_REQUIRED",

          message:
            "Administrator access required",
        });

        return;
      }

      // ==================================
      // REQUEST VALIDATION
      // ==================================

      const result =
        updateMissionSettingsSchema.safeParse(
          req.body
        );

      if (!result.success) {
        res.status(400).json({
          success: false,

          code: "VALIDATION_ERROR",

          message:
            "Invalid mission configuration",

          errors:
            result.error.issues.map(
              (issue) => ({
                field:
                  issue.path.join("."),

                message: issue.message,
              })
            ),
        });

        return;
      }

      // ==================================
      // UPDATE SETTINGS
      // ==================================

      const settings =
        await updateMissionSettings(
          result.data,
          req.user.id
        );

      res.status(200).json({
        success: true,

        message:
          "Mission configuration updated successfully",

        data: settings,
      });
    } catch (error) {
      if (
        error instanceof
        MissionSettingsError
      ) {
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
  };
