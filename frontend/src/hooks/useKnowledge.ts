import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";

import axios from "axios";

import {
  getLearningOverview,
  getLearningProgress,
  getBookmarks,
  getContinueLearning,
  searchTopics,
  updateBookmark,
} from "../services/knowledgeService";

import type {
  LearningOverview,
  SubjectLearningProgress,
  LearningRecord,
  Topic,
} from "../types/knowledge";

// ========================================
// ERROR HANDLER
// ========================================

const getErrorMessage = (
  error: unknown
): string => {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "Unable to connect to Learning API."
    );
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong.";
};

// ========================================
// KNOWLEDGE HOOK
// ========================================

export default function useKnowledge() {

  const [overview, setOverview] =
    useState<LearningOverview | null>(null);

  const [subjects, setSubjects] =
    useState<SubjectLearningProgress[]>([]);

  const [records, setRecords] =
    useState<LearningRecord[]>([]);

  const [bookmarks, setBookmarks] =
    useState<LearningRecord[]>([]);

  const [continueLearning, setContinueLearning] =
    useState<LearningRecord | null>(null);

  const [query, setQuery] =
    useState("");

  const [searchResults, setSearchResults] =
    useState<Topic[]>([]);

  const [searching, setSearching] =
    useState(false);

  const [searchError, setSearchError] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [updatingBookmark, setUpdatingBookmark] =
    useState<string | null>(null);

  const requestId = useRef(0);

  const bookmarkLock = useRef(false);

  // ======================================
  // LOAD KNOWLEDGE DATA
  // ======================================

  const loadKnowledge = useCallback(
    async (silent = false) => {

      const id = ++requestId.current;

      try {

        setLoading(!silent);
        setRefreshing(silent);
        setError("");

        const [
          overviewResponse,
          progressResponse,
          bookmarksResponse,
          continueResponse,
        ] = await Promise.all([
          getLearningOverview(),
          getLearningProgress(),
          getBookmarks(),
          getContinueLearning(),
        ]);

        if (id !== requestId.current) {
          return;
        }

        setOverview(
          overviewResponse.data.overview
        );

        setSubjects(
          overviewResponse.data.subjects
        );

        setRecords(
          progressResponse.data
        );

        setBookmarks(
          bookmarksResponse.data
        );

        setContinueLearning(
          continueResponse.data
        );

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

    void loadKnowledge();

    return () => {
      requestId.current++;
    };

  }, [loadKnowledge]);

  // ======================================
  // DEBOUNCED TOPIC SEARCH
  // ======================================

  useEffect(() => {

    const value = query.trim();

    setSearchError("");
    setSearchResults([]);

    if (value.length < 2) {
      setSearching(false);
      return;
    }

    const controller =
      new AbortController();

    setSearching(true);

    const timeout = window.setTimeout(
      async () => {
        try {

          const response =
            await searchTopics(
              value,
              controller.signal
            );

          if (!controller.signal.aborted) {
            setSearchResults(response.data);
          }

        } catch (err) {

          if (
            !controller.signal.aborted &&
            !axios.isCancel(err)
          ) {
            setSearchError(
              getErrorMessage(err)
            );
          }

        } finally {

          if (!controller.signal.aborted) {
            setSearching(false);
          }

        }
      },
      350
    );

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };

  }, [query]);

  // ======================================
  // BOOKMARK IDS
  // ======================================

  const bookmarkedIds = useMemo(
    () =>
      new Set(
        bookmarks.map(
          (record) => record.topic._id
        )
      ),
    [bookmarks]
  );

  // ======================================
  // TOGGLE BOOKMARK
  // ======================================

  const toggleBookmark = async (
    topicId: string
  ) => {

    if (bookmarkLock.current) {
      return;
    }

    bookmarkLock.current = true;

    try {

      setUpdatingBookmark(topicId);
      setActionError("");

      const bookmarked =
        !bookmarkedIds.has(topicId);

      await updateBookmark(
        topicId,
        bookmarked
      );

      await loadKnowledge(true);

    } catch (err) {

      setActionError(
        getErrorMessage(err)
      );

    } finally {

      setUpdatingBookmark(null);

      bookmarkLock.current = false;

    }
  };

  // ======================================
  // FILTER SUBJECTS
  // ======================================

  const filteredSubjects = useMemo(() => {

    const value =
      query.trim().toLowerCase();

    if (!value) {
      return subjects;
    }

    return subjects.filter(
      (subject) =>
        subject.name
          .toLowerCase()
          .includes(value) ||

        subject.nameMl
          .toLowerCase()
          .includes(value) ||

        subject.slug
          .toLowerCase()
          .includes(value)
    );

  }, [subjects, query]);

  // ======================================
  // IN-PROGRESS LESSONS
  // ======================================

  const inProgressLessons = useMemo(
    () =>
      records.filter(
        (record) =>
          record.status === "in-progress" &&
          record.topic.status === "published" &&
          record.topic.verificationStatus ===
            "verified"
      ),
    [records]
  );

  // ======================================
  // RETURN
  // ======================================

  return {
    overview,
    subjects,
    filteredSubjects,

    records,
    bookmarks,
    bookmarkedIds,

    continueLearning,
    inProgressLessons,

    query,
    setQuery,

    searchResults,
    searching,
    searchError,

    loading,
    refreshing,
    error,
    actionError,

    updatingBookmark,
    toggleBookmark,

    refresh: () => loadKnowledge(true),
  };
}