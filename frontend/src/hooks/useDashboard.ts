import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import axios from "axios";

import {
  getTodayPlan,
  getMissionProgress,
} from "../services/missionService";

import type {
  StudyPlan,
  MissionProgress,
  MissionCalendar,
} from "../types/mission";

// ========================================
// ERROR HANDLER
// ========================================

const getErrorMessage = (
  error: unknown
): string => {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "Unable to connect to Mission API."
    );
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong.";
};

// ========================================
// DASHBOARD HOOK
// ========================================

export default function useDashboard() {

  const [todayPlan, setTodayPlan] =
    useState<StudyPlan | null>(null);

  const [progress, setProgress] =
    useState<MissionProgress | null>(null);

  const [calendar, setCalendar] =
    useState<MissionCalendar | null>(null);

  const [isPreview, setIsPreview] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const requestId = useRef(0);

  // ======================================
  // FETCH DASHBOARD DATA
  // ======================================

  const fetchDashboard = useCallback(
    async (silent = false) => {

      const id = ++requestId.current;

      try {
        setLoading(!silent);
        setRefreshing(silent);
        setError("");

        const [
          todayResponse,
          progressResponse,
        ] = await Promise.all([
          getTodayPlan(),
          getMissionProgress(),
        ]);

        if (id !== requestId.current) {
          return;
        }

        setTodayPlan(todayResponse.data);

        setCalendar(todayResponse.calendar);

        setIsPreview(todayResponse.isPreview);

        setProgress(progressResponse.data);

      } catch (err) {

        if (id === requestId.current) {
          setError(getErrorMessage(err));
        }

      } finally {

        if (id === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }

      }
    },
    []
  );

  // ======================================
  // INITIAL LOAD
  // ======================================

  useEffect(() => {

    void fetchDashboard();

    return () => {
      requestId.current++;
    };

  }, [fetchDashboard]);

  // ======================================
  // REFRESH WHEN WINDOW GAINS FOCUS
  // ======================================

  useEffect(() => {

    const handleFocus = () => {
      void fetchDashboard(true);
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

  }, [fetchDashboard]);

  // ======================================
  // DERIVED DATA
  // ======================================

  const overview = progress?.overview;

  const dailyProgress = todayPlan?.progress;

  const subjects = progress?.subjects ?? [];

  const phases = progress?.phases ?? [];

  const tasks = todayPlan?.tasks ?? [];

  const completedTasks = tasks.filter(
    (task) => task.completed
  );

  const pendingTasks = tasks.filter(
    (task) => !task.completed
  );

  const nextTask = pendingTasks[0] ?? null;

  // ======================================
  // RETURN DASHBOARD DATA
  // ======================================

  return {
    todayPlan,
    progress,
    calendar,
    overview,
    dailyProgress,

    subjects,
    phases,
    tasks,

    completedTasks,
    pendingTasks,
    nextTask,

    isPreview,
    loading,
    refreshing,
    error,

    refresh: () => fetchDashboard(true),
  };
}