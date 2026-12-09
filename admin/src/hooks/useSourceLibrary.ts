
import {
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

import {
  getSources,
  getSourceOverview,
  getSourceSubjects,
  updateSourceStatus,
} from "../services/sourceService";

import { getApiError } from "../services/api";

import {
  DEFAULT_SOURCE_FILTERS,
  type SourceFilters,
  type LibrarySource,
  type SourceOverviewData,
  type SourceSubject,
  type SourcePagination,
} from "../types/source";

const EMPTY_PAGINATION: SourcePagination = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

export function useSourceLibrary() {
  const [sources, setSources] = useState<
    LibrarySource[]
  >([]);

  const [subjects, setSubjects] = useState<
    SourceSubject[]
  >([]);

  const [overview, setOverview] =
    useState<SourceOverviewData | null>(null);

  const [filters, setFilters] =
    useState<SourceFilters>({
      ...DEFAULT_SOURCE_FILTERS,
    });

  const [pagination, setPagination] =
    useState<SourcePagination>(EMPTY_PAGINATION);

  const [searchInput, setSearchInput] =
    useState("");

  const [loading, setLoading] = useState(true);

  const [overviewLoading, setOverviewLoading] =
    useState(true);

  const [error, setError] = useState("");
  const [overviewError, setOverviewError] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [notice, setNotice] = useState("");

  const [processingId, setProcessingId] =
    useState<string | null>(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const actionLock = useRef(false);

  // ========================================
  // SEARCH DEBOUNCE
  // ========================================

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((previous) => {
        const search = searchInput.trim();

        if (previous.search === search) {
          return previous;
        }

        return {
          ...previous,
          search,
          page: 1,
        };
      });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // ========================================
  // LOAD OVERVIEW AND SUBJECTS
  // ========================================

  useEffect(() => {
    const controller = new AbortController();

    async function loadOverview() {
      setOverviewLoading(true);
      setOverviewError("");

      try {
        const [overviewData, subjectData] =
          await Promise.all([
            getSourceOverview(controller.signal),
            getSourceSubjects(controller.signal),
          ]);

        if (controller.signal.aborted) return;

        setOverview(overviewData);
        setSubjects(subjectData);
      } catch (error) {
        if (controller.signal.aborted) return;

        setOverviewError(
          getApiError(
            error,
            "Unable to load library statistics."
          )
        );
      } finally {
        if (!controller.signal.aborted) {
          setOverviewLoading(false);
        }
      }
    }

    void loadOverview();

    return () => controller.abort();
  }, [refreshKey]);

  // ========================================
  // LOAD SOURCES
  // ========================================

  useEffect(() => {
    const controller = new AbortController();

    async function loadSources() {
      setLoading(true);
      setError("");

      try {
        const response = await getSources(
          filters,
          controller.signal
        );

        if (controller.signal.aborted) return;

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

        setSources(response.data);
        setPagination(response.pagination);
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          getApiError(
            error,
            "Unable to load reference sources."
          )
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadSources();

    return () => controller.abort();
  }, [filters, refreshKey]);

  // ========================================
  // FILTERS
  // ========================================

  function updateFilter<
    K extends keyof SourceFilters
  >(key: K, value: SourceFilters[K]) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
      page: key === "page" ? Number(value) : 1,
    }));
  }

  function setPage(page: number) {
    setFilters((previous) => ({
      ...previous,
      page: Math.max(1, page),
    }));
  }

  function resetFilters() {
    setSearchInput("");

    setFilters({
      ...DEFAULT_SOURCE_FILTERS,
    });
  }

  const refresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  // ========================================
  // ARCHIVE / RESTORE
  // ========================================

  async function toggleSourceStatus(
    source: LibrarySource
  ) {
    if (actionLock.current) return;

    const nextStatus =
      source.status === "active"
        ? "archived"
        : "active";

    const confirmed = window.confirm(
      nextStatus === "archived"
        ? "Archive this source? It will no longer be available for Mithra AI selection."
        : "Restore this source? Manual verification will be required again."
    );

    if (!confirmed) return;

    actionLock.current = true;

    setProcessingId(source._id);
    setActionError("");
    setNotice("");

    try {
      const response = await updateSourceStatus(
        source._id,
        nextStatus
      );

      setNotice(
        response.message ||
          "Source status updated."
      );

      refresh();
    } catch (error) {
      setActionError(
        getApiError(
          error,
          "Unable to update source status."
        )
      );
    } finally {
      actionLock.current = false;
      setProcessingId(null);
    }
  }

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    filters.subject !== "all" ||
    filters.sourceType !== "all" ||
    filters.language !== "all" ||
    filters.verificationStatus !== "all" ||
    filters.status !== "active";

  return {
    sources,
    subjects,
    overview,
    filters,
    pagination,

    searchInput,
    setSearchInput,

    loading,
    overviewLoading,

    error,
    overviewError,
    actionError,
    notice,
    setNotice,

    processingId,

    updateFilter,
    setPage,
    resetFilters,
    refresh,
    toggleSourceStatus,
    hasActiveFilters,
  };
}
