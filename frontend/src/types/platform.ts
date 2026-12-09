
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

export interface PublicPlatformConfig {
  branding: BrandingSettings;
  regional: RegionalSettings;
  updatedAt: string | null;
}

export interface PublicPlatformConfigResponse {
  success: boolean;
  data: PublicPlatformConfig;
}
