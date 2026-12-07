import {
  useState,
  useEffect,
  useCallback,
} from "react";

import axios from "axios";

import {
  getStudioOverview,
  getStudioSubjects,
  getStudioTopics,
  getStudioLessonDetails,
  calculateContentCompletion,
} from "../services/lessonStudioService";

import type {
  StudioFilters,
  StudioSubject,
  StudioLesson,
  StudioOverview,
  StudioPagination,
} from "../types/lessonStudio";

// ========================================
// DEFAULT FILTERS
// ========================================

const DEFAULT_FILTERS: StudioFilters = {
  search: "",
  subject: "all",
  status: "all",
  verificationStatus: "all",
  difficulty: "all",
  page: 1,
  limit: 10,
};

const DEFAULT_PAGINATION: StudioPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

// ========================================
// ERROR HANDLER
// ========================================

function getErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (axios.isAxiosError(error)) {
    const message =
      error.response?.data?.message;

    if (typeof message === "string") {
      return message;
    }

    return error.message || fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

// ========================================
// MAIN HOOK
// ========================================

export function useLessonStudio() {
  const [filters, setFilters] =
    useState<StudioFilters>(
      DEFAULT_FILTERS
    );

  const [searchInput, setSearchInput] =
    useState("");

  const [subjects, setSubjects] =
    useState<StudioSubject[]>([]);

  const [lessons, setLessons] =
    useState<StudioLesson[]>([]);

  const [overview, setOverview] =
    useState<StudioOverview | null>(null);

  const [pagination, setPagination] =
    useState<StudioPagination>(
      DEFAULT_PAGINATION
    );

  const [loading, setLoading] =
    useState(true);

  const [overviewLoading, setOverviewLoading] =
    useState(true);

  const [completionLoading, setCompletionLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [overviewError, setOverviewError] =
    useState("");

  const [completionError, setCompletionError] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  // ========================================
  // DEBOUNCED SEARCH
  // ========================================

  useEffect(() => {
    const timeout = window.setTimeout(
      () => {
        setFilters((previous) => {
          const search =
            searchInput.trim();

          if (previous.search === search) {
            return previous;
          }

          return {
            ...previous,
            search,
            page: 1,
          };
        });
      },
      400
    );

    return () =>
      window.clearTimeout(timeout);

  }, [searchInput]);

  // ========================================
  // LOAD OVERVIEW & SUBJECTS
  // ========================================

  useEffect(() => {
    const controller =
      new AbortController();

    const loadOverview = async () => {
      setOverviewLoading(true);
      setOverviewError("");

      try {
        const [
          overviewData,
          subjectData,
        ] = await Promise.all([
          getStudioOverview(
            controller.signal
          ),

          getStudioSubjects(
            controller.signal
          ),
        ]);

        if (controller.signal.aborted) {
          return;
        }

        setOverview(overviewData);
        setSubjects(subjectData);

      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setOverviewError(
          getErrorMessage(
            error,
            "Unable to load lesson statistics."
          )
        );

      } finally {
        if (!controller.signal.aborted) {
          setOverviewLoading(false);
        }
      }
    };

    void loadOverview();

    return () => controller.abort();

  }, [refreshKey]);

  // ========================================
  // LOAD LESSONS & COMPLETION
  // ========================================

  useEffect(() => {
    const controller =
      new AbortController();

    const loadLessons = async () => {
      setLoading(true);
      setCompletionLoading(false);

      setError("");
      setCompletionError("");

      setLessons([]);

      try {
        const response =
          await getStudioTopics(
            filters,
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        // Correct page when the result
        // count changes.

        const lastPage = Math.max(
          1,
          response.pagination.totalPages
        );

        if (filters.page > lastPage) {
          setFilters((previous) => ({
            ...previous,
            page: lastPage,
          }));

          return;
        }

        const initialLessons:
          StudioLesson[] =
            response.data.map((topic) => ({
              ...topic,
              completion: null,
            }));

        setLessons(initialLessons);

        setPagination(
          response.pagination
        );

        setLoading(false);

        if (initialLessons.length === 0) {
          return;
        }

        setCompletionLoading(true);

        // Fetch lesson details in small
        // batches to limit concurrency.

        const BATCH_SIZE = 4;

        let failedCount = 0;

        for (
          let index = 0;
          index < initialLessons.length;
          index += BATCH_SIZE
        ) {
          if (controller.signal.aborted) {
            return;
          }

          const batch =
            initialLessons.slice(
              index,
              index + BATCH_SIZE
            );

          const results =
            await Promise.allSettled(
              batch.map(async (lesson) => {
                const details =
                  await getStudioLessonDetails(
                    lesson._id,
                    controller.signal
                  );

                return {
                  id: lesson._id,

                  completion:
                    calculateContentCompletion(
                      details
                    ),
                };
              })
            );

          if (controller.signal.aborted) {
            return;
          }

          setLessons((previous) =>
            previous.map((lesson) => {
              const result =
                results.find(
                  (item) =>
                    item.status ===
                      "fulfilled" &&
                    item.value.id ===
                      lesson._id
                );

              if (
                result?.status ===
                "fulfilled"
              ) {
                return {
                  ...lesson,

                  completion:
                    result.value.completion,
                };
              }

              return lesson;
            })
          );

          failedCount += results.filter(
            (result) =>
              result.status === "rejected"
          ).length;
        }

        if (failedCount > 0) {
          setCompletionError(
            `Completion details could not be loaded for ${failedCount} lesson(s).`
          );
        }

      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          getErrorMessage(
            error,
            "Unable to load lessons."
          )
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setCompletionLoading(false);
        }
      }
    };

    void loadLessons();

    return () => controller.abort();

  }, [filters, refreshKey]);

  // ========================================
  // UPDATE FILTERS
  // ========================================

  const updateFilter = useCallback(
    <
      K extends
        | "subject"
        | "status"
        | "verificationStatus"
        | "difficulty"
        | "limit"
    >(
      key: K,
      value: StudioFilters[K]
    ) => {
      setFilters((previous) => ({
        ...previous,
        [key]: value,
        page: 1,
      }));
    },
    []
  );

  // ========================================
  // PAGINATION
  // ========================================

  const setPage = (page: number) => {
    const lastPage = Math.max(
      1,
      pagination.totalPages
    );

    const safePage = Math.min(
      Math.max(1, page),
      lastPage
    );

    setFilters((previous) => ({
      ...previous,
      page: safePage,
    }));
  };

  // ========================================
  // RESET FILTERS
  // ========================================

  const resetFilters = () => {
    setSearchInput("");

    setFilters({
      ...DEFAULT_FILTERS,
    });
  };

  // ========================================
  // REFRESH
  // ========================================

  const refresh = useCallback(() => {
    setRefreshKey(
      (previous) => previous + 1
    );
  }, []);

  const hasActiveFilters =
    searchInput.trim() !== "" ||
    filters.subject !== "all" ||
    filters.status !== "all" ||
    filters.verificationStatus !== "all" ||
    filters.difficulty !== "all";

  return {
    lessons,
    subjects,
    overview,

    filters,
    pagination,

    searchInput,
    setSearchInput,

    loading,
    overviewLoading,
    completionLoading,

    error,
    overviewError,
    completionError,

    hasActiveFilters,

    updateFilter,
    setPage,
    resetFilters,
    refresh,
  };
}