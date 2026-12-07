import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";

import axios from "axios";

import {
  getSubjectBySlug,
  getSubjectProgress,
  updateBookmark,
} from "../services/knowledgeService";

import type {
  Subject,
  SubjectProgressDetails,
  Difficulty,
  LearningStatus,
} from "../types/knowledge";

// ========================================
// FILTER TYPES
// ========================================

export type DifficultyFilter =
  | "all"
  | Difficulty;

export type StatusFilter =
  | "all"
  | LearningStatus
  | "bookmarked";

export type AvailabilityFilter =
  | "all"
  | "available"
  | "upcoming";

// ========================================
// ERROR HANDLER
// ========================================

const getErrorMessage = (
  error: unknown
): string => {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "Unable to connect to Subject API."
    );
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong.";
};

// ========================================
// SUBJECT HOOK
// ========================================

export default function useSubject(
  slug: string
) {

  const [subject, setSubject] =
    useState<Subject | null>(null);

  const [details, setDetails] =
    useState<SubjectProgressDetails | null>(null);

  const [query, setQuery] =
    useState("");

  const [difficulty, setDifficulty] =
    useState<DifficultyFilter>("all");

  const [status, setStatus] =
    useState<StatusFilter>("all");

  const [availability, setAvailability] =
    useState<AvailabilityFilter>("all");

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [updatingBookmark, setUpdatingBookmark] =
    useState<string | null>(null);

  const requestId = useRef(0);

  const bookmarkLock = useRef(false);

  const activeSlug = useRef(slug);

  // ======================================
  // LOAD SUBJECT DATA
  // ======================================

  const loadSubject = useCallback(
    async (silent = false) => {

      const id = ++requestId.current;

      if (!slug) {
        setError("Invalid subject.");
        setLoading(false);
        setRefreshing(false);
        return;
      }

      try {

        setLoading(!silent);
        setRefreshing(silent);
        setError("");

        const [
          subjectResponse,
          progressResponse,
        ] = await Promise.all([
          getSubjectBySlug(slug),
          getSubjectProgress(slug),
        ]);

        if (id !== requestId.current) {
          return;
        }

        setSubject(
          subjectResponse.data
        );

        setDetails(
          progressResponse.data
        );

      } catch (err) {

        if (id === requestId.current) {
          setError(
            getErrorMessage(err)
          );
        }

      } finally {

        if (id === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }

      }

    },
    [slug]
  );

  // ======================================
  // INITIAL LOAD & SUBJECT CHANGE
  // ======================================

  useEffect(() => {

    activeSlug.current = slug;

    setSubject(null);
    setDetails(null);

    setQuery("");
    setDifficulty("all");
    setStatus("all");
    setAvailability("all");

    setNotice("");
    setActionError("");

    void loadSubject();

    return () => {
      requestId.current++;
      activeSlug.current = "";
    };

  }, [slug, loadSubject]);

  // ======================================
  // NOTICE AUTO DISMISS
  // ======================================

  useEffect(() => {

    if (!notice) return;

    const timer = window.setTimeout(
      () => setNotice(""),
      3000
    );

    return () => {
      window.clearTimeout(timer);
    };

  }, [notice]);

  // ======================================
  // TOPICS
  // ======================================

  const topics = useMemo(
    () => details?.topics ?? [],
    [details]
  );

  const overview = details?.overview;

  // ======================================
  // SEARCH & FILTER
  // ======================================

  const filteredTopics = useMemo(() => {

    const value =
      query.trim().toLowerCase();

    return topics.filter((topic) => {

      const matchesSearch =
        !value ||
        topic.title
          .toLowerCase()
          .includes(value) ||
        topic.titleMl
          .toLowerCase()
          .includes(value) ||
        topic.slug
          .toLowerCase()
          .includes(value);

      const matchesDifficulty =
        difficulty === "all" ||
        topic.difficulty === difficulty;

      const matchesStatus =
        status === "all" ||
        (
          status === "bookmarked"
            ? topic.learningProgress.isBookmarked
            : topic.learningProgress.status === status
        );

      const matchesAvailability =
        availability === "all" ||
        (
          availability === "available"
            ? topic.isAvailable
            : !topic.isAvailable
        );

      return (
        matchesSearch &&
        matchesDifficulty &&
        matchesStatus &&
        matchesAvailability
      );

    });

  }, [
    topics,
    query,
    difficulty,
    status,
    availability,
  ]);

  // ======================================
  // CONTINUE LEARNING
  // ======================================

  const continueTopic = useMemo(() => {

    const unfinished = topics
      .filter(
        (topic) =>
          topic.isAvailable &&
          topic.learningProgress.status ===
            "in-progress"
      )
      .sort((a, b) => {

        const first = a.learningProgress
          .lastStudiedAt
          ? new Date(
              a.learningProgress.lastStudiedAt
            ).getTime()
          : 0;

        const second = b.learningProgress
          .lastStudiedAt
          ? new Date(
              b.learningProgress.lastStudiedAt
            ).getTime()
          : 0;

        return second - first;

      });

    return unfinished[0] ?? null;

  }, [topics]);

  // ======================================
  // FIRST AVAILABLE LESSON
  // ======================================

  const nextTopic = useMemo(
    () =>
      topics.find(
        (topic) =>
          topic.isAvailable &&
          topic.learningProgress.status !==
            "completed"
      ) ?? null,
    [topics]
  );

  // ======================================
  // BOOKMARK ACTION
  // ======================================

  const toggleBookmark = async (
    topicId: string
  ) => {

    if (bookmarkLock.current) {
      return;
    }

    const topic = topics.find(
      (item) => item._id === topicId
    );

    if (!topic) return;

    const currentSlug = slug;

    bookmarkLock.current = true;

    try {

      setUpdatingBookmark(topicId);
      setActionError("");
      setNotice("");

      const bookmarked =
        !topic.learningProgress.isBookmarked;

      await updateBookmark(
        topicId,
        bookmarked
      );

      if (
        activeSlug.current !== currentSlug
      ) {
        return;
      }

      // Update local UI after successful API request.

      setDetails((previous) => {

        if (!previous) return previous;

        const updatedTopics =
          previous.topics.map((item) =>
            item._id === topicId
              ? {
                  ...item,

                  learningProgress: {
                    ...item.learningProgress,
                    isBookmarked: bookmarked,
                  },
                }
              : item
          );

        return {
          ...previous,

          topics: updatedTopics,

          overview: {
            ...previous.overview,

            bookmarkedTopics:
              updatedTopics.filter(
                (item) =>
                  item.learningProgress.isBookmarked
              ).length,
          },
        };

      });

      setNotice(
        bookmarked
          ? "Topic bookmarked successfully."
          : "Bookmark removed."
      );

      await loadSubject(true);

    } catch (err) {

      if (
        activeSlug.current === currentSlug
      ) {
        setActionError(
          getErrorMessage(err)
        );
      }

    } finally {

      bookmarkLock.current = false;
      setUpdatingBookmark(null);

    }

  };

  // ======================================
  // RESET FILTERS
  // ======================================

  const resetFilters = () => {
    setQuery("");
    setDifficulty("all");
    setStatus("all");
    setAvailability("all");
  };

  const hasActiveFilters =
    query.trim().length > 0 ||
    difficulty !== "all" ||
    status !== "all" ||
    availability !== "all";

  // ======================================
  // RETURN
  // ======================================

  return {
    subject,
    overview,

    topics,
    filteredTopics,

    continueTopic,
    nextTopic,

    query,
    setQuery,

    difficulty,
    setDifficulty,

    status,
    setStatus,

    availability,
    setAvailability,

    hasActiveFilters,
    resetFilters,

    loading,
    refreshing,

    error,
    actionError,
    notice,

    updatingBookmark,
    toggleBookmark,

    refresh: () => loadSubject(true),
  };
}