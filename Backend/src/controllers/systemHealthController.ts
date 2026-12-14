import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  getSystemHealth,
} from "../services/systemHealthService.js";

// ========================================
// GET SYSTEM HEALTH
// ========================================

export async function getHealthReport(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const health = await getSystemHealth();

    return res.status(200).json({
      success: true,
      data: health,
    });
  } catch (error) {
    next(error);
  }
}