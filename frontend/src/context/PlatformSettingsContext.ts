
import { createContext } from "react";

import type {
  BrandingSettings,
  RegionalSettings,
  PublicPlatformConfig,
} from "../types/platform";

export interface PlatformSettingsContextValue {
  config: PublicPlatformConfig;

  branding: BrandingSettings;

  regional: RegionalSettings;

  loading: boolean;

  error: string;

  isFallback: boolean;

  refreshConfig: () => Promise<void>;
}

export const PlatformSettingsContext =
  createContext<
    PlatformSettingsContextValue | undefined
  >(undefined);
