
import { Types } from "mongoose";
import { z } from "zod";

import MithraSettings from "../models/MithraSettings.js";

function readInteger(
  value: string | undefined,
  fallback: number,
  min: number,
  max: number
) {
  if (!value?.trim()) return fallback;

  const number = Number(value);

  if (!Number.isInteger(number)) {
    return fallback;
  }

  return Math.min(
    max,
    Math.max(min, number)
  );
}

export function mithraError(
  message: string,
  statusCode: number
) {
  return Object.assign(
    new Error(message),
    { statusCode }
  );
}

export const mithraUpdateSchema = z.object({
  expectedVersion: z.number()
    .int()
    .min(1)
    .max(Number.MAX_SAFE_INTEGER),

  enabled: z.boolean(),

  model: z.string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-zA-Z0-9._-]+$/),

  timeout: z.number()
    .int()
    .min(10000)
    .max(180000),

  maxOutputTokens: z.number()
    .int()
    .min(2048)
    .max(32768),

  dailyStudentLimit: z.number()
    .int()
    .min(1)
    .max(500),
}).strict();

export async function getMithraSettings() {
  await MithraSettings.init();

  const existing =
    await MithraSettings.findOne({
      key: "mithra",
    });

  if (existing) return existing;

  try {
    return await MithraSettings.create({
      key: "mithra",
      enabled: true,
      provider: "gemini",

      model:
        process.env.GEMINI_MODEL?.trim() ||
        "gemini-3.1-flash-lite",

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

      dailyStudentLimit: 20,
      version: 1,
      updatedBy: null,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      const created =
        await MithraSettings.findOne({
          key: "mithra",
        });

      if (created) return created;
    }

    throw error;
  }
}

export async function updateMithraSettings(
  input: unknown,
  adminId: string
) {
  const data = mithraUpdateSchema.parse(input);

  if (!Types.ObjectId.isValid(adminId)) {
    throw mithraError(
      "Invalid administrator.",
      401
    );
  }

  await getMithraSettings();

  const {
    expectedVersion,
    ...configuration
  } = data;

  if (
    expectedVersion >=
    Number.MAX_SAFE_INTEGER
  ) {
    throw mithraError(
      "Configuration version limit reached.",
      409
    );
  }

  const updated =
    await MithraSettings.findOneAndUpdate(
      {
        key: "mithra",
        version: expectedVersion,
      },
      {
        $set: {
          ...configuration,
          updatedBy: new Types.ObjectId(adminId),
        },
        $inc: {
          version: 1,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

  if (!updated) {
    throw mithraError(
      "Configuration changed. Refresh and try again.",
      409
    );
  }

  return updated;
}

export function formatMithraSettings(
  settings: Awaited<
    ReturnType<typeof getMithraSettings>
  >
) {
  return {
    enabled: settings.enabled,
    provider: settings.provider,
    model: settings.model,
    timeout: settings.timeout,
    maxOutputTokens: settings.maxOutputTokens,
    dailyStudentLimit: settings.dailyStudentLimit,

    apiKeyConfigured: Boolean(
      process.env.GEMINI_API_KEY?.trim()
    ),

    version: settings.version,
    updatedAt: settings.updatedAt.toISOString(),
  };
}
