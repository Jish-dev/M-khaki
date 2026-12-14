import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  auditQuerySchema,
  getAuditOverview,
  getAuditLogs,
  getAuditLogById,
  exportAuditLogs,
} from "../services/auditLogService.js";

// ========================================
// OVERVIEW
// ========================================

export async function getOverview(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await getAuditOverview();

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// ACTIVITY HISTORY
// ========================================

export async function getLogs(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result =
      auditQuerySchema.safeParse(
        req.query
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid audit filters.",
      });
    }

    const data = await getAuditLogs(
      result.data
    );

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// SINGLE RECORD
// ========================================

export async function getLog(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid audit record.",
      });
    }

    const data =
      await getAuditLogById(id);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Audit record not found.",
      });
    }

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// EXPORT AUDIT LOGS
// ========================================

export async function downloadLogs(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result =
      auditQuerySchema.safeParse(
        req.query
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid export filters.",
      });
    }

    const data = await exportAuditLogs(
      result.data
    );

    const date = new Date()
      .toISOString()
      .slice(0, 10);

    const filename =
      "mission-khaki-audit-" +
      date +
      ".json";

    res.setHeader(
      "Content-Type",
      "application/json; charset=utf-8"
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="' +
        filename +
        '"'
    );

    return res.status(200).send(
      JSON.stringify(data)
    );
  } catch (error) {
    next(error);
  }
}