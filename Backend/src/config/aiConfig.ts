
import {
  getMithraSettings,
  mithraError,
} from "../services/mithraSettingsService.js";

export async function getAIConfig() {
  const settings = await getMithraSettings();

  if (!settings.enabled) {
    throw mithraError(
      "Mithra AI is currently disabled.",
      503
    );
  }

  const apiKey =
    process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    throw mithraError(
      "Mithra AI is not configured.",
      503
    );
  }

  if (
    !/^[a-zA-Z0-9._-]+$/.test(settings.model)
  ) {
    throw mithraError(
      "Invalid AI model configuration.",
      503
    );
  }

  return {
    provider: "gemini" as const,
    apiKey,
    model: settings.model,
    timeout: settings.timeout,
    maxOutputTokens: settings.maxOutputTokens,
    dailyStudentLimit: settings.dailyStudentLimit,
  };
}
