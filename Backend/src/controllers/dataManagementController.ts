import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  getDatabaseOverview,
  getCollectionStatistics,
  exportContent,
  exportConfiguration,
  DataManagementError,
} from "../services/dataManagementService.js";

// ========================================
// ERROR HANDLER
// ========================================

function handleDataError(
  error: unknown,
  res: Response,
  next: NextFunction
) {
  if (error instanceof DataManagementError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  next(error);
}

// ========================================
// DATABASE OVERVIEW
// ========================================

export async function getOverview(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const overview = await getDatabaseOverview();

    return res.status(200).json({
      success: true,
      data: overview,
    });
  } catch (error) {
    return handleDataError(error, res, next);
  }
}

// ========================================
// COLLECTION STATISTICS
// ========================================

export async function getCollections(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const collections =
      await getCollectionStatistics();

    return res.status(200).json({
      success: true,
      data: collections,
    });
  } catch (error) {
    return handleDataError(error, res, next);
  }
}

// ========================================
// JSON DOWNLOAD
// ========================================

function sendJSONDownload(
  res: Response,
  data: unknown,
  exportType: "content" | "configuration"
) {
  const date = new Date()
    .toISOString()
    .slice(0, 10);

  const filename =
    "mission-khaki-" +
    exportType +
    "-" +
    date +
    ".json";

  const json = JSON.stringify(data);

  if (
    Buffer.byteLength(json, "utf8") >
    20 * 1024 * 1024
  ) {
    throw new DataManagementError(
      "Export exceeds the supported size limit.",
      413
    );
  }

  res.setHeader(
    "Content-Type",
    "application/json; charset=utf-8"
  );

  res.setHeader(
    "Content-Disposition",
    'attachment; filename="' + filename + '"'
  );

  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  return res.status(200).send(json);
}

// ========================================
// EXPORT CONTENT
// ========================================

export async function downloadContent(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await exportContent();

    return sendJSONDownload(
      res,
      data,
      "content"
    );
  } catch (error) {
    return handleDataError(error, res, next);
  }
}

// ========================================
// EXPORT CONFIGURATION
// ========================================

export async function downloadConfiguration(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await exportConfiguration();

    return sendJSONDownload(
      res,
      data,
      "configuration"
    );
  } catch (error) {
    return handleDataError(error, res, next);
  }
}