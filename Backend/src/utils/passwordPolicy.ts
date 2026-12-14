
import {
  getSecuritySettings,
  SecuritySettingsError,
} from "../services/securitySettingsService.js";

const SPECIAL_CHARACTER_REGEX =
  /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/;

export async function enforcePasswordPolicy(
  password: string
): Promise<void> {
  const settings = await getSecuritySettings();

  if (
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new SecuritySettingsError(
      "Password must not exceed 72 UTF-8 bytes.",
      400
    );
  }

  if (
    password.length <
    settings.minimumPasswordLength
  ) {
    throw new SecuritySettingsError(
      `Password must contain at least ${settings.minimumPasswordLength} characters.`,
      400
    );
  }

  if (!/[A-Z]/.test(password)) {
    throw new SecuritySettingsError(
      "Password must contain an uppercase letter.",
      400
    );
  }

  if (!/[a-z]/.test(password)) {
    throw new SecuritySettingsError(
      "Password must contain a lowercase letter.",
      400
    );
  }

  if (!/[0-9]/.test(password)) {
    throw new SecuritySettingsError(
      "Password must contain a number.",
      400
    );
  }

  if (!SPECIAL_CHARACTER_REGEX.test(password)) {
    throw new SecuritySettingsError(
      "Password must contain a special character.",
      400
    );
  }
}
