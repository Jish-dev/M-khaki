
import {
  createContext,
} from "react";

import type {
  PublicPlatformConfig,
  PlatformSettings,
  BrandingSettings,
  RegionalSettings,
} from "../types/settings";

export interface PlatformSettingsContextValue {
  config: PublicPlatformConfig;

  branding: BrandingSettings;

  regional: RegionalSettings;

  loading: boolean;

  error: string;

  isFallback: boolean;

  refreshConfig: () => Promise<void>;

  applySavedSettings: (
    settings: PlatformSettings
  ) => void;
}

export const PlatformSettingsContext =
  createContext<
    PlatformSettingsContextValue | undefined
  >(undefined);
