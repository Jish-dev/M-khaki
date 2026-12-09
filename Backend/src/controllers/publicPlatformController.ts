
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  getPublicPlatformConfig,
} from "../services/platformSettingsService.js";

// ========================================
// GET PUBLIC PLATFORM CONFIGURATION
// ========================================

export async function getPlatformConfig(
  _req: Request,

  res: Response,

  next: NextFunction
) {
  try {
    const config =
      await getPublicPlatformConfig();

    // Prevent stale branding and preferences.

    res.setHeader(
      "Cache-Control",
      "no-store"
    );

    res.status(200).json({
      success: true,

      data: config,
    });
  } catch (error) {
    next(error);
  }
}
