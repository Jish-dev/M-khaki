import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  getAdminOverview,
} from "../services/adminService";

import {
  getApiError,
} from "../services/api";

import type {
  AdminDashboardData,
} from "../types/admin";

export const useAdminDashboard = () => {
  const [data, setData] =
    useState<AdminDashboardData | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  const controllerRef =
    useRef<AbortController | null>(
      null
    );

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      controllerRef.current?.abort();

      const controller =
        new AbortController();

      controllerRef.current =
        controller;

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const result =
          await getAdminOverview(
            controller.signal
          );

        if (!controller.signal.aborted) {
          setData(result);

          setLastUpdated(new Date());
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            getApiError(
              error,
              "Unable to load dashboard."
            )
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    void loadDashboard();

    const handleFocus = () => {
      void loadDashboard(true);
    };

    window.addEventListener(
      "focus",
      handleFocus
    );

    return () => {
      controllerRef.current?.abort();

      window.removeEventListener(
        "focus",
        handleFocus
      );
    };
  }, [loadDashboard]);

  return {
    data,

    overview:
      data?.overview ?? null,

    recentTopics:
      data?.recentTopics ?? [],

    loading,
    refreshing,
    error,
    lastUpdated,

    refresh: () =>
      loadDashboard(true),
  };
};