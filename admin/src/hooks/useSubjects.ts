import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";

import {
  getAdminSubjects,
  createAdminSubject,
  updateAdminSubject,
  updateSubjectStatus,
} from "../services/subjectService";

import {
  getApiError,
} from "../services/api";

import type {
  AdminSubject,
  SubjectFormData,
  SubjectOverview,
  SubjectStatusFilter,
  SubjectPriorityFilter,
} from "../types/subject";

export const useSubjects = () => {
  const [subjects, setSubjects] =
    useState<AdminSubject[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [updatingId, setUpdatingId] =
    useState<string | null>(null);

  const [error, setError] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<SubjectStatusFilter>("all");

  const [priorityFilter, setPriorityFilter] =
    useState<SubjectPriorityFilter>("all");

  const requestRef =
    useRef<AbortController | null>(null);

  const mutationLock = useRef(false);

  // ========================================
  // LOAD SUBJECTS
  // ========================================

  const loadSubjects = useCallback(
    async (isRefresh = false) => {
      requestRef.current?.abort();

      const controller =
        new AbortController();

      requestRef.current = controller;

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const data =
          await getAdminSubjects(
            controller.signal
          );

        if (!controller.signal.aborted) {
          setSubjects(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            getApiError(
              error,
              "Unable to load subjects."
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
    void loadSubjects();

    return () => {
      requestRef.current?.abort();
    };
  }, [loadSubjects]);

  // ========================================
  // NOTICE AUTO CLEAR
  // ========================================

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(
      () => setNotice(""),
      4000
    );

    return () =>
      window.clearTimeout(timeout);
  }, [notice]);

  // ========================================
  // FILTER SUBJECTS
  // ========================================

  const filteredSubjects = useMemo(() => {
    const query =
      search.trim().toLowerCase();

    return subjects
      .filter((subject) => {
        const matchesSearch =
          !query ||
          [
            subject.name,
            subject.nameMl,
            subject.slug,
            subject.description,
          ].some((value) =>
            (value || "")
              .toLowerCase()
              .includes(query)
          );

        const matchesStatus =
          statusFilter === "all" ||
          (
            statusFilter === "active" &&
            subject.isActive
          ) ||
          (
            statusFilter === "inactive" &&
            !subject.isActive
          );

        const matchesPriority =
          priorityFilter === "all" ||
          subject.priority === priorityFilter;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesPriority
        );
      })
      .sort(
        (a, b) =>
          a.order - b.order ||
          a.name.localeCompare(b.name)
      );
  }, [
    subjects,
    search,
    statusFilter,
    priorityFilter,
  ]);

  // ========================================
  // SUBJECT STATISTICS
  // ========================================

  const overview = useMemo<SubjectOverview>(
    () => ({
      totalSubjects: subjects.length,

      activeSubjects: subjects.filter(
        (subject) => subject.isActive
      ).length,

      inactiveSubjects: subjects.filter(
        (subject) => !subject.isActive
      ).length,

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
    }),
    [subjects]
  );

  // ========================================
  // CREATE OR UPDATE SUBJECT
  // ========================================

  const saveSubject = async (
    payload: SubjectFormData,
    subjectId?: string
  ): Promise<boolean> => {
    if (mutationLock.current) {
      return false;
    }

    mutationLock.current = true;

    requestRef.current?.abort();

    setLoading(false);
    setRefreshing(false);
    setSaving(true);
    setActionError("");
    setNotice("");

    try {
      if (subjectId) {
        // Preserve existing subject slug.
        const { slug: existingSlug, ...updates } =
          payload;

        void existingSlug;

        const updated =
          await updateAdminSubject(
            subjectId,
            updates
          );

        setSubjects((previous) =>
          previous.map((subject) =>
            subject._id === subjectId
              ? { ...subject, ...updated }
              : subject
          )
        );

        setNotice(
          "Subject updated successfully."
        );
      } else {
        const created =
          await createAdminSubject(
            payload
          );

        setSubjects((previous) => [
          ...previous,
          {
            ...created,
            totalTopics: 0,
            publishedTopics: 0,
            draftTopics: 0,
            pendingTopics: 0,
          },
        ]);

        setNotice(
          "Subject created successfully."
        );
      }

      await loadSubjects(true);

      return true;
    } catch (error) {
      setActionError(
        getApiError(
          error,
          "Unable to save subject."
        )
      );

      return false;
    } finally {
      mutationLock.current = false;
      setSaving(false);
    }
  };

  // ========================================
  // ACTIVATE / DEACTIVATE
  // ========================================

  const toggleSubjectStatus = async (
    subject: AdminSubject
  ): Promise<boolean> => {
    if (mutationLock.current) {
      return false;
    }

    mutationLock.current = true;

    requestRef.current?.abort();

    setLoading(false);
    setRefreshing(false);

    setUpdatingId(subject._id);
    setActionError("");
    setNotice("");

    const nextStatus = !subject.isActive;

    try {
      const updated =
        await updateSubjectStatus(
          subject._id,
          nextStatus
        );

      setSubjects((previous) =>
        previous.map((item) =>
          item._id === subject._id
            ? { ...item, ...updated }
            : item
        )
      );

      setNotice(
        nextStatus
          ? `${subject.name} activated.`
          : `${subject.name} deactivated.`
      );

      await loadSubjects(true);

      return true;
    } catch (error) {
      setActionError(
        getApiError(
          error,
          "Unable to update subject status."
        )
      );

      return false;
    } finally {
      mutationLock.current = false;
      setUpdatingId(null);
    }
  };

  // ========================================
  // RESET FILTERS
  // ========================================

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
  };

  return {
    subjects,
    filteredSubjects,
    overview,

    loading,
    refreshing,
    saving,
    updatingId,

    error,
    actionError,
    notice,

    search,
    setSearch,

    statusFilter,
    setStatusFilter,

    priorityFilter,
    setPriorityFilter,

    resetFilters,

    clearActionError: () =>
      setActionError(""),

    clearNotice: () =>
      setNotice(""),

    refresh: () => {
      if (!mutationLock.current) {
        return loadSubjects(true);
      }
    },

    saveSubject,
    toggleSubjectStatus,
  };
};