
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  ReactNode,
} from "react";

import {
  PlatformSettingsContext,
} from "./PlatformSettingsContext";

import {
  DEFAULT_PLATFORM_CONFIG,
} from "../config/platformDefaults";

import {
  getPublicPlatformConfig,
} from "../services/settingsService";

import type {
  PlatformSettings,
  PublicPlatformConfig,
} from "../types/settings";

interface PlatformSettingsProviderProps {
  children: ReactNode;
}

// ========================================
// PROVIDER
// ========================================

export default function PlatformSettingsProvider({
  children,
}: PlatformSettingsProviderProps) {
  const [config, setConfig] =
    useState<PublicPlatformConfig>(
      DEFAULT_PLATFORM_CONFIG
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [isFallback, setIsFallback] =
    useState(true);

  const mountedRef = useRef(false);

  const requestIdRef = useRef(0);

  const controllerRef =
    useRef<AbortController | null>(
      null
    );

  // ========================================
  // FETCH PLATFORM CONFIGURATION
  // ========================================

  const refreshConfig = useCallback(
    async () => {
      if (!mountedRef.current) return;

      const requestId =
        ++requestIdRef.current;

      controllerRef.current?.abort();

      const controller =
        new AbortController();

      controllerRef.current =
        controller;

      setLoading(true);

      setError("");

      try {
        const data =
          await getPublicPlatformConfig(
            controller.signal
          );

        if (
          !mountedRef.current ||
          controller.signal.aborted ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        setConfig(data);

        setIsFallback(false);
      } catch {
        if (
          !mountedRef.current ||
          controller.signal.aborted ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        // Keep the last successful configuration.

        setError(
          "Unable to refresh platform configuration."
        );
      } finally {
        if (
          mountedRef.current &&
          requestId === requestIdRef.current
        ) {
          controllerRef.current = null;

          setLoading(false);
        }
      }
    },
    []
  );

  // ========================================
  // APPLY SUCCESSFULLY SAVED SETTINGS
  // ========================================

  const applySavedSettings = useCallback(
    (settings: PlatformSettings) => {
      if (!mountedRef.current) return;

      // Prevent an older GET response from
      // replacing newly saved settings.

      requestIdRef.current += 1;

      controllerRef.current?.abort();

      controllerRef.current = null;

      setConfig({
        branding: {
          ...settings.branding,
        },

        regional: {
          ...settings.regional,
        },

        updatedAt:
          settings.updatedAt,
      });

      setIsFallback(false);

      setLoading(false);

      setError("");
    },
    []
  );

  // ========================================
  // INITIAL FETCH
  // ========================================

  useEffect(() => {
    mountedRef.current = true;

    void refreshConfig();

    return () => {
      mountedRef.current = false;

      requestIdRef.current += 1;

      controllerRef.current?.abort();

      controllerRef.current = null;
    };
  }, [refreshConfig]);

  // ========================================
  // REFRESH ON WINDOW FOCUS
  // ========================================

  useEffect(() => {
    let lastRefresh = 0;

    const handleFocus = () => {
      const now = Date.now();

      // Avoid unnecessary repeated requests.

      if (now - lastRefresh < 30000) {
        return;
      }

      lastRefresh = now;

      void refreshConfig();
    };

    window.addEventListener(
      "focus",
      handleFocus
    );

    return () => {
      window.removeEventListener(
        "focus",
        handleFocus
      );
    };
  }, [refreshConfig]);

  // ========================================
  // BROWSER TITLE
  // ========================================

  useEffect(() => {
    document.title =
      `${config.branding.applicationName} | Admin Control Room`;
  }, [
    config.branding.applicationName,
  ]);

  // ========================================
  // CONTEXT VALUE
  // ========================================

  const value = useMemo(
    () => ({
      config,

      branding: config.branding,

      regional: config.regional,

      loading,

      error,

      isFallback,

      refreshConfig,

      applySavedSettings,
    }),

    [
      config,
      loading,
      error,
      isFallback,
      refreshConfig,
      applySavedSettings,
    ]
  );

  return (
    <PlatformSettingsContext.Provider
      value={value}
    >
      {children}
    </PlatformSettingsContext.Provider>
  );
}
