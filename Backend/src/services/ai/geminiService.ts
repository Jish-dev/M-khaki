import {
  getAIConfig,
} from "../../config/aiConfig.js";

interface GeminiResponse {
  candidates?: Array<{
    finishReason?: string;

    content?: {
      parts?: Array<{
        text?: string;
        thought?: boolean;
      }>;
    };
  }>;

  promptFeedback?: {
    blockReason?: string;
  };

  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
}

function aiError(
  message: string,
  statusCode: number
) {
  return Object.assign(
    new Error(message),
    { statusCode }
  );
}

export async function generateGeminiJSON(
  systemPrompt: string,
  userPrompt: string
) {
  const config = getAIConfig();

  const endpoint =
    `https://generativelanguage.googleapis.com` +
    `/v1beta/models/${config.model}:generateContent`;

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    config.timeout
  );

  try {
    const response = await fetch(endpoint, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": config.apiKey,
      },

      signal: controller.signal,

      body: JSON.stringify({
        systemInstruction: {
          parts: [
            { text: systemPrompt },
          ],
        },

        contents: [
          {
            role: "user",
            parts: [
              { text: userPrompt },
            ],
          },
        ],

        generationConfig: {
          temperature: 0.2,
          maxOutputTokens:
            config.maxOutputTokens,

          responseMimeType:
            "application/json",
        },
      }),
    });

    if (!response.ok) {
      const providerError = await response.text();

      console.error(
        "========================================"
      );

      console.error("MITHRA AI PROVIDER ERROR");

      console.error("HTTP Status:", response.status);

      console.error("Model:", config.model);

      console.error("Provider Response:", providerError);

      console.error(
        "========================================"
      );

      if (response.status === 429) {
        throw aiError(
          "AI usage limit reached. Try again later.",
          429
        );
      }

      if (response.status === 400) {
        throw aiError(
          "Invalid AI request. Check backend terminal.",
          400
        );
      }

      if (
        response.status === 401 ||
        response.status === 403
      ) {
        throw aiError(
          "AI provider authentication failed.",
          503
        );
      }

      if (response.status === 404) {
        throw aiError(
          "Configured Gemini model is unavailable.",
          503
        );
      }

      if (response.status === 503) {
        throw aiError(
          "Gemini service is temporarily unavailable.",
          503
        );
      }

      throw aiError(
        "AI provider request failed. Check backend terminal.",
        502
      );
    }

    const data =
      await response.json() as GeminiResponse;

    const candidate = data.candidates?.[0];

    if (
      !candidate ||
      candidate.finishReason !== "STOP"
    ) {
      throw aiError(
        "AI generation was incomplete or blocked. " +
        "Try a shorter lesson.",
        502
      );
    }

    const text = candidate.content?.parts
      ?.filter((part) => !part.thought)
      .map((part) => part.text || "")
      .join("")
      .trim();

    if (!text) {
      throw aiError(
        "AI returned empty content.",
        502
      );
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(text);
    } catch {
      throw aiError(
        "AI returned invalid JSON. Generate again.",
        502
      );
    }

    return {
      data: parsed,

      metadata: {
        provider: config.provider,
        model: config.model,

        inputTokens:
          data.usageMetadata?.promptTokenCount,

        outputTokens:
          data.usageMetadata?.candidatesTokenCount,

        totalTokens:
          data.usageMetadata?.totalTokenCount,
      },
    };

  } catch (error) {
    if (controller.signal.aborted) {
      throw aiError(
        "AI generation timed out.",
        504
      );
    }

    if (
      error instanceof Error &&
      "statusCode" in error
    ) {
      throw error;
    }

    throw aiError(
      "Unable to connect to the AI provider.",
      502
    );

  } finally {
    clearTimeout(timeout);
  }
}