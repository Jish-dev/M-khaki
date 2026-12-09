
export type DateFormat =
  | "DD/MM/YYYY"
  | "DD-MM-YYYY"
  | "YYYY-MM-DD";

export interface BrandingSettings {
  applicationName: string;
  tagline: string;
  taglineMl: string;
  description: string;
  establishedYear: number;
}

export interface RegionalSettings {
  interfaceLanguage: "en";
  learningLanguage: "ml";
  timezone: "Asia/Kolkata";
  dateFormat: DateFormat;
}

export interface PlatformSettings {
  id: string;
  branding: BrandingSettings;
  regional: RegionalSettings;
  version: number;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GeneralSettingsForm {
  branding: BrandingSettings;
  regional: RegionalSettings;
}

export interface UpdateGeneralSettingsPayload {
  branding?: Partial<BrandingSettings>;
  regional?: Partial<RegionalSettings>;
  expectedVersion: number;
}

export interface GeneralSettingsResponse {
  success: boolean;
  message?: string;
  data: PlatformSettings;
}

export interface SettingsValidationError {
  field: string;
  message: string;
}

export type SettingsFieldErrors =
  Record<string, string>;

export const DATE_FORMAT_OPTIONS: {
  value: DateFormat;
  label: string;
  example: string;
}[] = [
  {
    value: "DD/MM/YYYY",
    label: "DD/MM/YYYY",
    example: "09/12/2026",
  },
  {
    value: "DD-MM-YYYY",
    label: "DD-MM-YYYY",
    example: "09-12-2026",
  },
  {
    value: "YYYY-MM-DD",
    label: "YYYY-MM-DD",
    example: "2026-12-09",
  },
];

export function createSettingsForm(
  settings: PlatformSettings
): GeneralSettingsForm {
  return {
    branding: {
      ...settings.branding,
    },
    regional: {
      ...settings.regional,
    },
  };
}

export interface PublicPlatformConfig {
  branding: BrandingSettings;

  regional: RegionalSettings;

  updatedAt: string | null;
}

export interface PublicPlatformConfigResponse {
  success: boolean;

  data: PublicPlatformConfig;
}