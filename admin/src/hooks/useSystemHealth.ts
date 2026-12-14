import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  fetchSystemHealth,
} from "../services/systemHealthService";

import {
  getApiError,
} from "../services/api";

import type {
  SystemHealthData,
} from "../types/systemHealth";

const REFRESH_INTERVAL = 30000;

export default function useSystemHealth() {
  const [health, setHealth] =
    useState<SystemHealthData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [autoRefresh, setAutoRefresh] =
    useState(true);

  const [error, setError] =
    useState("");

  const [latency, setLatency] =
    useState<number | null>(null);

  const controllerRef =
    useRef<AbortController | null>(null);

  const mountedRef = useRef(false);

  // ========================================
  // FETCH HEALTH
  // ========================================

  const refresh = useCallback(async () => {
    if (controllerRef.current) return;

    const controller =
      new AbortController();

    controllerRef.current = controller;

    setRefreshing(true);
    setError("");

    const start = performance.now();

    try {
      const result =
        await fetchSystemHealth(
          controller.signal
        );

      if (
        !mountedRef.current ||
        controller.signal.aborted
      ) {
        return;
      }

      setHealth(result);

      setLatency(
        Math.round(
          performance.now() - start
        )
      );
    } catch (err) {
      if (
        !mountedRef.current ||
        controller.signal.aborted
      ) {
        return;
      }

      setError(
        getApiError(
          err,
          "Unable to retrieve system health."
        )
      );
    } finally {
      if (
        controllerRef.current === controller
      ) {
        controllerRef.current = null;

        if (mountedRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }
  }, []);

  // ========================================
  // INITIAL LOAD
  // ========================================

  useEffect(() => {
    mountedRef.current = true;

    void refresh();

    return () => {
      mountedRef.current = false;

      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, [refresh]);

  // ========================================
  // AUTO REFRESH
  // ========================================

  useEffect(() => {
    if (!autoRefresh) return;

    const refreshIfVisible = () => {
      if (
        document.visibilityState === "visible"
      ) {
        void refresh();
      }
    };

    const interval = window.setInterval(
      refreshIfVisible,
      REFRESH_INTERVAL
    );

    document.addEventListener(
      "visibilitychange",
      refreshIfVisible
    );

    return () => {
      window.clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        refreshIfVisible
      );
    };
  }, [autoRefresh, refresh]);

  return {
    health,
    loading,
    refreshing,
    autoRefresh,
    error,
    latency,
    setAutoRefresh,
    refresh,
  };
}