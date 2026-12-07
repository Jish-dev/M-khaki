import {
  useState,
  useEffect,
  useMemo,
  useRef,
} from "react";

import {
  getAdminTopics,
  createAdminTopic,
  updateAdminTopic,
} from "../services/topicService";

import {
  getAdminSubjects,
} from "../services/subjectService";

import {
  getApiError,
} from "../services/api";

import {
  DEFAULT_TOPIC_FILTERS,
} from "../types/topic";

import type {
  AdminTopic,
  TopicFilters,
  TopicPagination,
  TopicFormData,
  UpdateTopicPayload,
} from "../types/topic";

import type {
  AdminSubject,
} from "../types/subject";

const INITIAL_PAGINATION: TopicPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

export const useTopics = () => {
  const [topics, setTopics] =
    useState<AdminTopic[]>([]);

  const [subjects, setSubjects] =
    useState<AdminSubject[]>([]);

  const [filters, setFilters] =
    useState<TopicFilters>({
      ...DEFAULT_TOPIC_FILTERS,
    });

  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [page, setPage] = useState(1);

  const [limit, setLimit] = useState(10);

  const [pagination, setPagination] =
    useState<TopicPagination>(
      INITIAL_PAGINATION
    );

  const [loading, setLoading] =
    useState(true);

  const [subjectsLoading, setSubjectsLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [subjectError, setSubjectError] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const mutationLock = useRef(false);

  // ========================================
  // SEARCH DEBOUNCE
  // ========================================

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(
        filters.search.trim()
      );
    }, 400);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [filters.search]);

  // ========================================
  // LOAD SUBJECTS
  // ========================================

  useEffect(() => {
    const controller = new AbortController();

    const loadSubjects = async () => {
      setSubjectsLoading(true);
      setSubjectError("");

      try {
        const data = await getAdminSubjects(
          controller.signal
        );

        if (!controller.signal.aborted) {
          setSubjects(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setSubjectError(
            getApiError(
              error,
              "Unable to load subjects."
            )
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setSubjectsLoading(false);
        }
      }
    };

    void loadSubjects();

    return () => controller.abort();
  }, [revision]);

  // ========================================
  // EFFECTIVE API FILTERS
  // ========================================

  const apiFilters = useMemo<TopicFilters>(
    () => ({
      search: debouncedSearch,
      subject: filters.subject,
      difficulty: filters.difficulty,
      examType: filters.examType,
      status: filters.status,
      verificationStatus:
        filters.verificationStatus,
    }),
    [
      debouncedSearch,
      filters.subject,
      filters.difficulty,
      filters.examType,
      filters.status,
      filters.verificationStatus,
    ]
  );

  // ========================================
  // LOAD TOPICS
  // ========================================

  useEffect(() => {
    if (
      filters.search.trim() !==
      debouncedSearch
    ) {
      return;
    }

    const controller = new AbortController();

    const loadTopics = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getAdminTopics(
          apiFilters,
          page,
          limit,
          controller.signal
        );

        if (controller.signal.aborted) {
          return;
        }

        const lastPage = Math.max(
          1,
          response.pagination.totalPages
        );

        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setTopics(response.data);
        setPagination(response.pagination);

      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            getApiError(
              error,
              "Unable to load topics."
            )
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadTopics();

    return () => controller.abort();

  }, [
    apiFilters,
    page,
    limit,
    revision,
    filters.search,
    debouncedSearch,
  ]);

  // ========================================
  // GLOBAL STATISTICS
  // ========================================

  const overview = useMemo(() => {
    return {
      totalTopics: subjects.reduce(
        (sum, subject) =>
          sum + subject.totalTopics,
        0
      ),

      publishedTopics: subjects.reduce(
        (sum, subject) =>
          sum + subject.publishedTopics,
        0
      ),

      draftTopics: subjects.reduce(
        (sum, subject) =>
          sum + subject.draftTopics,
        0
      ),

      pendingTopics: subjects.reduce(
        (sum, subject) =>
          sum + subject.pendingTopics,
        0
      ),
    };
  }, [subjects]);

  // ========================================
  // UPDATE FILTER
  // ========================================

  const updateFilter = <
    K extends keyof TopicFilters
  >(
    key: K,
    value: TopicFilters[K]
  ) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));

    setPage(1);
  };

  const resetFilters = () => {
    setFilters({
      ...DEFAULT_TOPIC_FILTERS,
    });

    setDebouncedSearch("");
    setPage(1);
  };

  const changeLimit = (value: number) => {
    setLimit(value);
    setPage(1);
  };

  const refresh = () => {
    setRevision((previous) => previous + 1);
  };

  // ========================================
  // SAVE TOPIC
  // ========================================

  const saveTopic = async (
    payload: TopicFormData,
    existingTopic?: AdminTopic
  ): Promise<boolean> => {
    if (mutationLock.current) {
      return false;
    }

    mutationLock.current = true;

    setSaving(true);
    setActionError("");
    setNotice("");

    try {
      if (existingTopic) {
        const updates: UpdateTopicPayload = {};

        // Send only changed metadata.
        // Order-only changes preserve verification.

        if (payload.title !== existingTopic.title) {
          updates.title = payload.title;
        }

        if (
          payload.titleMl !== existingTopic.titleMl
        ) {
          updates.titleMl = payload.titleMl;
        }

        if (
          payload.description !==
          (existingTopic.description || "")
        ) {
          updates.description = payload.description;
        }

        if (
          payload.difficulty !==
          existingTopic.difficulty
        ) {
          updates.difficulty = payload.difficulty;
        }

        if (
          payload.estimatedMinutes !==
          existingTopic.estimatedMinutes
        ) {
          updates.estimatedMinutes =
            payload.estimatedMinutes;
        }

        if (
          payload.order !== existingTopic.order
        ) {
          updates.order = payload.order;
        }

        const oldExams = [
          ...existingTopic.examTypes,
        ].sort().join(",");

        const newExams = [
          ...payload.examTypes,
        ].sort().join(",");

        if (oldExams !== newExams) {
          updates.examTypes = payload.examTypes;
        }

        if (Object.keys(updates).length === 0) {
          setNotice("No changes to save.");
          return true;
        }

        const requiresVerification =
          Object.keys(updates).some(
            (key) => key !== "order"
          );

        if (
          requiresVerification &&
          (
            existingTopic.status === "published" ||
            existingTopic.verificationStatus ===
              "verified"
          )
        ) {
          const confirmed = window.confirm(
            "Changing this topic will reset its verification " +
            "and move it to draft. Continue?"
          );

          if (!confirmed) {
            return false;
          }
        }

        const response = await updateAdminTopic(
          existingTopic._id,
          updates
        );

        setNotice(
          response.message ||
          "Topic updated successfully."
        );

      } else {
        const response =
          await createAdminTopic(payload);

        setNotice(
          response.message ||
          "Topic created successfully."
        );

        resetFilters();
      }

      refresh();

      return true;

    } catch (error) {
      setActionError(
        getApiError(
          error,
          "Unable to save topic."
        )
      );

      return false;

    } finally {
      mutationLock.current = false;
      setSaving(false);
    }
  };

  // ========================================
  // CLEAR NOTIFICATION
  // ========================================

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(
      () => setNotice(""),
      5000
    );

    return () => window.clearTimeout(timeout);
  }, [notice]);

  return {
    topics,
    subjects,
    filters,
    pagination,
    overview,

    page,
    limit,
    setPage,
    changeLimit,

    loading:
      loading ||
      filters.search.trim() !== debouncedSearch,

    subjectsLoading,
    saving,

    error,
    subjectError,
    actionError,
    notice,

    updateFilter,
    resetFilters,
    refresh,
    saveTopic,

    clearNotice: () => setNotice(""),
    clearActionError: () => setActionError(""),
  };
};