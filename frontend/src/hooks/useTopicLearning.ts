import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import axios from "axios";

import {
  getTopicById,
  getTopicProgress,
  startLearning,
  updateReadingProgress,
  updateBookmark,
  updateLessonCompletion,
} from "../services/knowledgeService";

import type {
  TopicDetails,
  LearningProgress,
} from "../types/knowledge";

// ========================================
// TYPES
// ========================================

export type SaveStatus =
  | "idle"
  | "saving"
  | "saved"
  | "error";

// ========================================
// ERROR HANDLER
// ========================================

function getErrorMessage(
  error: unknown
): string {

  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "Unable to connect to Learning API."
    );
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong.";
}

// ========================================
// TOPIC LEARNING HOOK
// ========================================

export default function useTopicLearning(
  topicId: string
) {

  const [topic, setTopic] =
    useState<TopicDetails | null>(null);

  const [progress, setProgress] =
    useState<LearningProgress | null>(null);

  const [readingProgress, setReadingProgress] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [saveStatus, setSaveStatus] =
    useState<SaveStatus>("idle");

  const [updatingBookmark, setUpdatingBookmark] =
    useState(false);

  const [updatingCompletion, setUpdatingCompletion] =
    useState(false);

  const [starting, setStarting] =
    useState(false);

  const requestId = useRef(0);

  const activeTopicId = useRef(topicId);

  const latestProgress = useRef(0);

  const savedProgress = useRef(0);

  const actionLock = useRef(false);

  const savingRef = useRef(false);

  const completedRef = useRef(false);

  const startedRef = useRef(false);

  const saveTimer = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  // ======================================
  // APPLY SERVER PROGRESS
  // ======================================

  const applyProgress = useCallback(
    (record: LearningProgress) => {

      const value = Math.max(
        0,
        Math.min(
          100,
          record.readingProgress ?? 0
        )
      );

      setProgress(record);

      setReadingProgress(value);

      latestProgress.current = value;

      savedProgress.current = value;

      completedRef.current =
        record.status === "completed";

      startedRef.current =
        record.status !== "not-started";

    },
    []
  );

  // ======================================
  // CLEAR SAVE TIMER
  // ======================================

  const clearSaveTimer = useCallback(() => {

    if (saveTimer.current !== null) {

      clearTimeout(saveTimer.current);

      saveTimer.current = null;

    }

  }, []);

  // ======================================
  // LOAD LESSON
  // ======================================

  const loadTopic = useCallback(async () => {

    const id = ++requestId.current;

    if (!topicId) {

      setError("Invalid topic.");

      setLoading(false);

      return;

    }

    try {

      setLoading(true);

      setError("");

      const topicResponse =
        await getTopicById(topicId);

      if (id !== requestId.current) return;

      const lesson = topicResponse.data;

      setTopic(lesson);

      const available =
        lesson.status === "published" &&
        lesson.verificationStatus === "verified";

      if (!available) {

        setProgress(null);

        return;

      }

      const progressResponse =
        await getTopicProgress(topicId);

      if (id !== requestId.current) return;

      if (progressResponse.data) {

        applyProgress(
          progressResponse.data
        );

      }

    } catch (err) {

      if (id === requestId.current) {

        setError(
          getErrorMessage(err)
        );

      }

    } finally {

      if (id === requestId.current) {

        setLoading(false);

      }

    }

  }, [topicId, applyProgress]);

  // ======================================
  // INITIAL LOAD
  // ======================================

  useEffect(() => {

    activeTopicId.current = topicId;

    setTopic(null);
    setProgress(null);
    setReadingProgress(0);

    setActionError("");
    setNotice("");
    setSaveStatus("idle");

    setStarting(false);
    setUpdatingBookmark(false);
    setUpdatingCompletion(false);

    latestProgress.current = 0;
    savedProgress.current = 0;

    completedRef.current = false;
    startedRef.current = false;

    actionLock.current = false;
    savingRef.current = false;

    void loadTopic();

    return () => {

      requestId.current++;

      activeTopicId.current = "";

      clearSaveTimer();

    };

  }, [
    topicId,
    loadTopic,
    clearSaveTimer,
  ]);

  // ======================================
  // SAVE READING PROGRESS
  // ======================================

  const saveReadingProgress =
    useCallback(async (): Promise<boolean> => {

      if (
        !topicId ||
        activeTopicId.current !== topicId
      ) {
        return false;
      }

      if (
        !startedRef.current ||
        completedRef.current
      ) {
        return true;
      }

      if (savingRef.current) {
        return false;
      }

      const value = latestProgress.current;

      if (value <= savedProgress.current) {
        return true;
      }

      savingRef.current = true;

      setSaveStatus("saving");

      try {

        const response =
          await updateReadingProgress(
            topicId,
            value
          );

        if (
          activeTopicId.current !== topicId
        ) {
          return false;
        }

        const serverValue =
          response.data?.readingProgress ??
          value;

        savedProgress.current = Math.max(
          savedProgress.current,
          serverValue
        );

        latestProgress.current = Math.max(
          latestProgress.current,
          savedProgress.current
        );

        setReadingProgress(
          latestProgress.current
        );

        if (response.data) {

          setProgress((previous) =>
            previous
              ? {
                  ...previous,
                  readingProgress:
                    savedProgress.current,
                  lastStudiedAt:
                    response.data?.lastStudiedAt ??
                    previous.lastStudiedAt,
                }
              : response.data
          );

        }

        setSaveStatus("saved");

        return true;

      } catch {

        if (
          activeTopicId.current === topicId
        ) {

          setSaveStatus("error");

        }

        return false;

      } finally {

        if (
          activeTopicId.current === topicId
        ) {

          savingRef.current = false;

        }

      }

    }, [topicId]);

  // ======================================
  // AUTO SAVE SCHEDULER
  // ======================================

  useEffect(() => {

    if (
      !startedRef.current ||
      completedRef.current ||
      readingProgress <= savedProgress.current ||
      updatingCompletion ||
      updatingBookmark
    ) {
      return;
    }

    clearSaveTimer();

    saveTimer.current = setTimeout(
      () => {

        void saveReadingProgress();

      },
      1500
    );

    return clearSaveTimer;

  }, [
    readingProgress,
    updatingCompletion,
    updatingBookmark,
    saveReadingProgress,
    clearSaveTimer,
  ]);

  // ======================================
  // START LESSON
  // ======================================

  const beginLearning = async () => {

    if (
      actionLock.current ||
      !topic ||
      startedRef.current
    ) {
      return;
    }

    if (
      topic.status !== "published" ||
      topic.verificationStatus !== "verified"
    ) {
      return;
    }

    actionLock.current = true;

    try {

      setStarting(true);

      setActionError("");

      const response =
        await startLearning(topicId);

      if (
        activeTopicId.current !== topicId
      ) return;

      if (response.data) {

        applyProgress(response.data);

      } else {

        const refreshed =
          await getTopicProgress(topicId);

        if (
          activeTopicId.current === topicId &&
          refreshed.data
        ) {

          applyProgress(refreshed.data);

        }

      }

    } catch (err) {

      if (
        activeTopicId.current === topicId
      ) {

        setActionError(
          getErrorMessage(err)
        );

      }

    } finally {

      if (
        activeTopicId.current === topicId
      ) {

        setStarting(false);

        actionLock.current = false;

      }

    }

  };

  // ======================================
  // TRACK READING
  // ======================================

  const trackReading = useCallback(
    (percentage: number) => {

      if (
        !startedRef.current ||
        completedRef.current
      ) {
        return;
      }

      // Reading progress does not automatically
      // mark the lesson as completed.

      const value = Math.max(
        0,
        Math.min(
          99,
          Math.floor(percentage)
        )
      );

      if (
        value > latestProgress.current
      ) {

        latestProgress.current = value;

        setReadingProgress(value);

      }

    },
    []
  );

  // ======================================
  // BOOKMARK
  // ======================================

  const toggleBookmark = async () => {

    if (
      actionLock.current ||
      savingRef.current ||
      !topic
    ) {
      return;
    }

    actionLock.current = true;

    clearSaveTimer();

    try {

      setUpdatingBookmark(true);

      setActionError("");

      const bookmarked =
        !progress?.isBookmarked;

      const response =
        await updateBookmark(
          topicId,
          bookmarked
        );

      if (
        activeTopicId.current !== topicId
      ) return;

      if (response.data) {

        const record = response.data;

        setProgress(record);

      } else {

        const refreshed =
          await getTopicProgress(topicId);

        if (
          activeTopicId.current !== topicId
        ) return;

        setProgress(refreshed.data);

      }

      setNotice(
        bookmarked
          ? "Lesson bookmarked."
          : "Bookmark removed."
      );

    } catch (err) {

      if (
        activeTopicId.current === topicId
      ) {

        setActionError(
          getErrorMessage(err)
        );

      }

    } finally {

      if (
        activeTopicId.current === topicId
      ) {

        setUpdatingBookmark(false);

        actionLock.current = false;

      }

    }

  };

  // ======================================
  // COMPLETE / UNDO LESSON
  // ======================================

  const changeCompletion = async (
    completed: boolean
  ) => {

    if (
      actionLock.current ||
      savingRef.current ||
      !startedRef.current
    ) {
      return;
    }

    actionLock.current = true;

    clearSaveTimer();

    try {

      setUpdatingCompletion(true);

      setActionError("");

      const saved =
        await saveReadingProgress();

      if (!saved) {

        throw new Error(
          "Unable to save reading progress. Please retry."
        );

      }

      const response =
        await updateLessonCompletion(
          topicId,
          completed
        );

      if (
        activeTopicId.current !== topicId
      ) return;

      if (response.data) {

        applyProgress(response.data);

      } else {

        const refreshed =
          await getTopicProgress(topicId);

        if (
          activeTopicId.current !== topicId
        ) return;

        if (refreshed.data) {

          applyProgress(refreshed.data);

        }

      }

      setSaveStatus("saved");

      setNotice(
        completed
          ? "Lesson completed successfully!"
          : "Lesson reopened."
      );

    } catch (err) {

      if (
        activeTopicId.current === topicId
      ) {

        setActionError(
          getErrorMessage(err)
        );

      }

    } finally {

      if (
        activeTopicId.current === topicId
      ) {

        setUpdatingCompletion(false);

        actionLock.current = false;

      }

    }

  };

  // ======================================
  // NOTICE AUTO DISMISS
  // ======================================

  useEffect(() => {

    if (!notice) return;

    const timer = setTimeout(
      () => setNotice(""),
      3500
    );

    return () => clearTimeout(timer);

  }, [notice]);

  // ======================================
  // FLUSH PENDING PROGRESS
  // ======================================

  const flushProgress = async () => {

    clearSaveTimer();

    return saveReadingProgress();

  };

  // ======================================
  // DERIVED VALUES
  // ======================================

  const isAvailable =
    topic?.status === "published" &&
    topic?.verificationStatus === "verified";

  const isCompleted =
    progress?.status === "completed";

  const isStarted =
    progress !== null &&
    progress.status !== "not-started";

  const isBookmarked =
    progress?.isBookmarked ?? false;

  const busy =
    starting ||
    updatingBookmark ||
    updatingCompletion ||
    saveStatus === "saving";

  // ======================================
  // RETURN
  // ======================================

  return {

    topic,
    progress,
    readingProgress,

    isAvailable,
    isCompleted,
    isStarted,
    isBookmarked,

    loading,
    error,
    actionError,
    notice,

    saveStatus,
    starting,
    updatingBookmark,
    updatingCompletion,
    busy,

    beginLearning,
    trackReading,
    toggleBookmark,
    changeCompletion,
    flushProgress,

    retry: loadTopic,

  };

}