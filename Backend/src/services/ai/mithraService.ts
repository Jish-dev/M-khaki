import {
  generateGeminiJSON,
} from "./geminiService.js";

import {
  MITHRA_SYSTEM_PROMPT,
  buildMithraPrompt,
} from "./mithraPrompt.js";

import {
  aiGeneratedContentSchema,
} from "../../validators/aiValidator.js";

import type {
  AIGenerationRequest,
  AITopicContext,
} from "../../types/ai.js";

export async function generateMithraLesson(
  topic: AITopicContext,
  request: AIGenerationRequest
) {
  const prompt = buildMithraPrompt(
    topic,
    request
  );

  const result = await generateGeminiJSON(
    MITHRA_SYSTEM_PROMPT,
    prompt
  );

  const validated =
    aiGeneratedContentSchema.safeParse(
      result.data
    );

  if (!validated.success) {
    console.error(
      "Mithra output validation failed:",
      validated.error.issues.map(
        (issue) => issue.path.join(".")
      )
    );

    throw Object.assign(
      new Error(
        "Generated content failed validation. " +
        "Try generating again."
      ),
      { statusCode: 502 }
    );
  }

  const content = validated.data;

  const allowedSourceIds = new Set(
    request.references.map(
      (_, index) => `S${index + 1}`
    )
  );

  const citedSourceIds = [
    ...content.sourceIds,

    ...content.modelQuestions.flatMap(
      (question) => question.sourceIds
    ),

    ...Array.from(
      [
        content.content,
        ...content.shortNotes,
        ...content.keyPoints,
        ...content.importantFacts,
        ...content.modelQuestions.flatMap(
          (question) => [
            question.question,
            question.explanation,
            ...question.options,
          ]
        ),
      ].join("\n").matchAll(/\[(S\d+)\]/g),
      (match) => match[1]
    ),
  ];

  if (
    citedSourceIds.some(
      (id) => !allowedSourceIds.has(id)
    )
  ) {
    throw Object.assign(
      new Error(
        "AI returned an unknown source reference."
      ),
      { statusCode: 502 }
    );
  }

  if (
    content.modelQuestions.length >
    request.questionCount
  ) {
    throw Object.assign(
      new Error(
        "AI returned too many questions."
      ),
      { statusCode: 502 }
    );
  }

  const warnings = [
    ...content.reviewWarnings,
  ];

  if (
    content.modelQuestions.length <
    request.questionCount
  ) {
    warnings.push(
      "The AI generated fewer questions " +
      "than requested."
    );
  }

  const sources = request.references.map(
    (reference, index) => ({
      title:
        `[S${index + 1}] ${reference.title}`,

      ...(reference.url
        ? { url: reference.url }
        : {}),

      ...(reference.page !== undefined
        ? { page: reference.page }
        : {}),
    })
  );

  return {
    ...content,
    reviewWarnings: warnings,
    sources,

    sourceType: "ai-generated" as const,

    metadata: {
      ...result.metadata,
      generatedAt: new Date().toISOString(),
    },
  };
}