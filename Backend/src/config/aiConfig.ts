function readInteger(
  value: string | undefined,
  fallback: number,
  min: number,
  max: number
): number {
  const number = Number(value);

  if (!Number.isInteger(number)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, number));
}

export function getAIConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  const model =
  process.env.GEMINI_MODEL?.trim() ||
  "gemini-3.8-flash";

  if (!apiKey) {
    throw Object.assign(
      new Error("Mithra AI is not configured."),
      { statusCode: 503 }
    );
  }

  if (!/^[a-zA-Z0-9._-]+$/.test(model)) {
    throw Object.assign(
      new Error("Invalid AI model configuration."),
      { statusCode: 503 }
    );
  }

  return {
    provider: "gemini" as const,
    apiKey,
    model,

    timeout: readInteger(
      process.env.AI_TIMEOUT_MS,
      120000,
      10000,
      180000
    ),

    maxOutputTokens: readInteger(
      process.env.AI_MAX_OUTPUT_TOKENS,
      16384,
      2048,
      32768
    ),
  };
}