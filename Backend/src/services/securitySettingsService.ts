
import mongoose from "mongoose";
import { z } from "zod";

import SecuritySettings
  from "../models/SecuritySettings.js";

export class SecuritySettingsError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "SecuritySettingsError";
  }
}

export const securityUpdateSchema = z
  .object({
    expectedVersion: z.number()
      .int()
      .min(1)
      .max(Number.MAX_SAFE_INTEGER - 1),

    sessionHours: z.number()
      .int()
      .min(1)
      .max(720),

    maxLoginAttempts: z.number()
      .int()
      .min(3)
      .max(20),

    loginWindowMinutes: z.number()
      .int()
      .min(5)
      .max(60),

    minimumPasswordLength: z.number()
      .int()
      .min(12)
      .max(64),
  })
  .strict();

export async function getSecuritySettings() {
  await SecuritySettings.init();

  const existing =
    await SecuritySettings.findOne({
      key: "security",
    });

  if (existing) return existing;

  try {
    return await SecuritySettings.create({
      key: "security",
      sessionHours: 168,
      maxLoginAttempts: 10,
      loginWindowMinutes: 15,
      minimumPasswordLength: 12,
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
      const settings =
        await SecuritySettings.findOne({
          key: "security",
        });

      if (settings) return settings;
    }

    throw error;
  }
}

export async function updateSecuritySettings(
  input: unknown,
  adminId: string
) {
  const parsed = securityUpdateSchema.parse(input);

  if (!mongoose.isObjectIdOrHexString(adminId)) {
    throw new SecuritySettingsError(
      "Invalid administrator.",
      401
    );
  }

  await getSecuritySettings();

  const {
    expectedVersion,
    ...configuration
  } = parsed;

  const updated =
    await SecuritySettings.findOneAndUpdate(
      {
        key: "security",
        version: expectedVersion,
      },
      {
        $set: {
          ...configuration,
          updatedBy:
            new mongoose.Types.ObjectId(adminId),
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
    throw new SecuritySettingsError(
      "Configuration changed. Refresh and try again.",
      409
    );
  }

  return updated;
}

export function formatSecuritySettings(
  settings: Awaited<
    ReturnType<typeof getSecuritySettings>
  >
) {
  return {
    sessionHours: settings.sessionHours,
    maxLoginAttempts: settings.maxLoginAttempts,
    loginWindowMinutes: settings.loginWindowMinutes,
    minimumPasswordLength:
      settings.minimumPasswordLength,

    passwordComplexityRequired: true,
    maximumPasswordBytes: 72,
    publicRegistrationEnabled: false,
    maintenanceModeAvailable: false,

    version: settings.version,
    updatedAt: settings.updatedAt.toISOString(),
  };
}
