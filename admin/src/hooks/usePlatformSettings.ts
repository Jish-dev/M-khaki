
import {
  useContext,
} from "react";

import {
  PlatformSettingsContext,
} from "../context/PlatformSettingsContext";

export default function usePlatformSettings() {
  const context = useContext(
    PlatformSettingsContext
  );

  if (!context) {
    throw new Error(
      "usePlatformSettings must be used within PlatformSettingsProvider."
    );
  }

  return context;
}
