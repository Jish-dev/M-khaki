
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { ReactNode } from "react";

import {
  PlatformSettingsContext,
} from "./PlatformSettingsContext";

import {
  DEFAULT_PLATFORM_CONFIG,
} from "../config/platformDefaults";

import {
  getPublicPlatformConfig,
} from "../services/platformService";

import type {
  PublicPlatformConfig,
} from "../types/platform";

interface PlatformSettingsProviderProps {
  children: ReactNode;
}

// ========================================
// REFRESH CONFIGURATION
// ========================================

const REFRESH_INTERVAL = 30000;

// ========================================
// PLATFORM SETTINGS PROVIDER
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

  const lastRefreshRef = useRef(0);

  const controllerRef =
    useRef<AbortController | null>(
      null
    );

  // ========================================
  // FETCH CONFIGURATION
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

      lastRefreshRef.current =
        Date.now();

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

        // Preserve the last successfully
        // retrieved platform configuration.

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
  // INITIAL CONFIGURATION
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
  // FOCUS & VISIBILITY SYNCHRONIZATION
  // ========================================

  useEffect(() => {
    const refreshIfNeeded = () => {
      if (
        document.visibilityState !==
        "visible"
      ) {
        return;
      }

      const elapsed =
        Date.now() -
        lastRefreshRef.current;

      if (elapsed < REFRESH_INTERVAL) {
        return;
      }

      void refreshConfig();
    };

    window.addEventListener(
      "focus",
      refreshIfNeeded
    );

    document.addEventListener(
      "visibilitychange",
      refreshIfNeeded
    );

    return () => {
      window.removeEventListener(
        "focus",
        refreshIfNeeded
      );

      document.removeEventListener(
        "visibilitychange",
        refreshIfNeeded
      );
    };
  }, [refreshConfig]);

  // ========================================
  // RECONNECT SYNCHRONIZATION
  // ========================================

  useEffect(() => {
    const handleOnline = () => {
      void refreshConfig();
    };

    window.addEventListener(
      "online",
      handleOnline
    );

    return () => {
      window.removeEventListener(
        "online",
        handleOnline
      );
    };
  }, [refreshConfig]);

  // ========================================
  // DYNAMIC BROWSER TITLE
  // ========================================

  useEffect(() => {
    document.title =
      config.branding.applicationName;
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
    }),

    [
      config,
      loading,
      error,
      isFallback,
      refreshConfig,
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
