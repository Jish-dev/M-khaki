import api from "./api";

import {
  getAdminTopicById,
  saveAdminLesson,
} from "./topicService";

import type {
  AIResponse,
  AIStatus,
  AIGenerationRequest,
  GeneratedLesson,
} from "../types/ai";

import type {
  LessonFormData,
} from "../types/lesson";

const BASE_URL = "/admin/ai";

// ========================================
// AI STATUS
// ========================================

export async function getAIStatus(
  signal?: AbortSignal
) {
  const response =
    await api.get<AIResponse<AIStatus>>(
      `${BASE_URL}/status`,
      { signal }
    );

  return response.data.data;
}

// ========================================
// GENERATE LESSON
// ========================================

export async function generateAILesson(
  payload: AIGenerationRequest,
  signal?: AbortSignal
) {
  const response =
    await api.post<
      AIResponse<GeneratedLesson>
    >(
      `${BASE_URL}/generate-lesson`,
      payload,
      {
        timeout: 190000,
        signal,
      }
    );

  return response.data.data;
}

// ========================================
// CONVERT QUESTIONS TO MARKDOWN
// ========================================

export function buildQuestionMarkdown(
  lesson: GeneratedLesson
): string {
  if (!lesson.modelQuestions.length) {
    return "";
  }

  const letters = ["A", "B", "C", "D"];

  const questions =
    lesson.modelQuestions.map(
      (question, index) => {
        const options =
          question.options.map(
            (option, optionIndex) =>
              `${letters[optionIndex]}. ${option}`
          ).join("\n\n");

        return [
          `### ചോദ്യം ${index + 1}`,
          question.question,
          options,

          `**ശരിയുത്തരം:** ${
            letters[question.correctAnswer]
          }. ${
            question.options[
              question.correctAnswer
            ]
          }`,

          `**വിശദീകരണം:** ${
            question.explanation
          }`,

          `**അവലംബം:** ${
            question.sourceIds
              .map((id) => `[${id}]`)
              .join(", ")
          }`,
        ].join("\n\n");
      }
    );

  return [
    "## മാതൃകാ ചോദ്യങ്ങൾ",
    "AI തയ്യാറാക്കിയ പരിശീലന ചോദ്യങ്ങൾ. " +
    "ഔദ്യോഗിക മുൻവർഷ ചോദ്യങ്ങളല്ല.",
    ...questions,
  ].join("\n\n");
}

// ========================================
// SAVE AI DRAFT
// ========================================

export async function saveGeneratedLesson(
  lesson: GeneratedLesson
) {
  const latest = await getAdminTopicById(
    lesson.topicId
  );

  if (
    latest.updatedAt !==
    lesson.topicUpdatedAt
  ) {
    throw new Error(
      "This topic has changed since generation. " +
      "Generate again before saving."
    );
  }

  const questionMarkdown =
    buildQuestionMarkdown(lesson);

  const payload: LessonFormData = {
    content: [
      lesson.content.trim(),
      questionMarkdown,
    ].filter(Boolean).join("\n\n---\n\n"),

    shortNotes: lesson.shortNotes,
    keyPoints: lesson.keyPoints,
    importantFacts: lesson.importantFacts,

    sources: lesson.sources,
    sourceType: "ai-generated",
  };

  return saveAdminLesson(
    lesson.topicId,
    payload
  );
}