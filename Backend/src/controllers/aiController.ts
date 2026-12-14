import type {
  Request,
  Response,
  NextFunction,
} from "express";

import Topic from "../models/Topic.js";
import Subject from "../models/Subject.js";

import {
  aiGenerationSchema,
} from "../validators/aiValidator.js";

import {
  generateMithraLesson,
} from "../services/ai/mithraService.js";

import {
  getAIConfig,
} from "../config/aiConfig.js";

import {
  aiSelectionSchema,
} from "../validators/aiSelectionValidator.js";

import {
  resolveVerifiedSources,
} from "../services/ai/sourceResolver.js";

import type {
  AIGenerationRequest,
} from "../types/ai.js";
// ========================================
// AI STATUS
// ========================================


export const getAIStatus = async (
  _req: Request,
  res: Response
) => {
  try {
    const config = await getAIConfig();

    return res.json({
      success: true,

      data: {
        configured: true,
        provider: config.provider,
        model: config.model,
      },
    });
  } catch {
    return res.json({
      success: true,

      data: {
        configured: false,
        provider: "gemini",
        model: null,
      },
    });
  }
};


// ========================================
// GENERATE LESSON
// ========================================


export async function generateAILesson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const parsed =
      aiSelectionSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid AI generation request.",
        errors: parsed.error.issues.map(
          (issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })
        ),
      });
    }

    const {
      sourceIds,
      references: manualReferences,
      ...settings
    } = parsed.data;

    // =====================================
    // VALIDATE TOPIC
    // =====================================

    const topic = await Topic.findById(
      settings.topicId
    );

    if (!topic) {
      return res.status(404).json({
        success: false,
        message: "Topic not found.",
      });
    }

    const subject = await Subject.findById(
      topic.subject
    );

    if (!subject || !subject.isActive) {
      return res.status(409).json({
        success: false,
        message:
          "The related subject is inactive or unavailable.",
      });
    }

    // =====================================
    // RESOLVE LIBRARY SOURCES
    // =====================================

    const resolution =
      await resolveVerifiedSources(sourceIds);

    const references = [
      ...resolution.references,
      ...manualReferences,
    ];

    // =====================================
    // BUILD EXISTING AI REQUEST
    // =====================================

    const generationRequest: AIGenerationRequest = {
      ...settings,
      references,
    };

    const generated = await generateMithraLesson(
      {
        title: topic.title,
        titleMl: topic.titleMl,
        subject: subject.name,
        subjectMl: subject.nameMl,
        examTypes: topic.examTypes,
      },
      generationRequest
    );

    // =====================================
    // REVIEW WARNINGS
    // =====================================

    const reviewWarnings = [
      ...generated.reviewWarnings,
      ...resolution.warnings,
    ];

    if (manualReferences.length > 0) {
      reviewWarnings.push(
        "Manual references were included. Their authenticity and factual accuracy require separate review."
      );
    }

    // =====================================
    // RESPONSE
    // =====================================

    return res.status(200).json({
      success: true,
      message:
        "Mithra AI lesson generated successfully.",

      data: {
        topicId: String(topic._id),
        topicTitle: topic.titleMl,

        topicUpdatedAt:
          topic.updatedAt.toISOString(),

        ...generated,

        reviewWarnings,

        resolvedSources:
          resolution.resolvedSources,

        referenceSummary: {
          librarySources:
            resolution.references.length,

          manualReferences:
            manualReferences.length,

          totalReferences:
            references.length,
        },

        status: "draft",
        verificationStatus: "pending",
      },
    });
  } catch (error) {
    next(error);
  }
}
