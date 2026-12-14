
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { ZodError } from "zod";

import {
  getMithraSettings,
  updateMithraSettings,
  formatMithraSettings,
} from "../services/mithraSettingsService.js";

export async function getMithraConfiguration(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const settings = await getMithraSettings();

    return res.json({
      success: true,
      data: formatMithraSettings(settings),
    });
  } catch (error) {
    next(error);
  }
}

export async function saveMithraConfiguration(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Administrator access required.",
      });
    }

    const settings =
      await updateMithraSettings(
        req.body,
        req.user.id
      );

    return res.json({
      success: true,
      message: "Mithra AI configuration saved.",
      data: formatMithraSettings(settings),
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid Mithra configuration.",
        errors: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    next(error);
  }
}

export async function testMithraConnection(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const settings = await getMithraSettings();

    const apiKey =
      process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return res.status(503).json({
        success: false,
        message: "Gemini API key is not configured.",
      });
    }

    const controller = new AbortController();

    const timer = setTimeout(
      () => controller.abort(),
      15000
    );

    const startedAt = Date.now();

    try {
      const response = await fetch(
        "https://generativelanguage.googleapis.com" +
        `/v1beta/models/${encodeURIComponent(settings.model)}`,
        {
          headers: {
            "x-goog-api-key": apiKey,
          },
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        return res.status(502).json({
          success: false,
          message:
            `Gemini model check failed (HTTP ${response.status}).`,
        });
      }

      const model = await response.json() as {
        supportedGenerationMethods?: string[];
      };

      if (
        !model.supportedGenerationMethods?.includes(
          "generateContent"
        )
      ) {
        return res.status(502).json({
          success: false,
          message:
            "Configured model does not support content generation.",
        });
      }

      return res.json({
        success: true,
        message: "Gemini model connection successful.",
        data: {
          connected: true,
          model: settings.model,
          responseTime: Date.now() - startedAt,
          checkedAt: new Date().toISOString(),
        },
      });
    } catch {
      return res.status(502).json({
        success: false,
        message: "Unable to connect to Gemini.",
      });
    } finally {
      clearTimeout(timer);
    }
  } catch (error) {
    next(error);
  }
}
