import {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";

import {
  getAdminTopicById,
  saveAdminLesson,
} from "../services/topicService";

import {
  getApiError,
} from "../services/api";

import {
  createEmptyLesson,
  createLessonForm,
} from "../types/lesson";

import type {
  LessonFormData,
  LessonSaveStatus,
} from "../types/lesson";

import type {
  AdminTopicDetails,
} from "../types/topic";

// ========================================
// NORMALIZE LESSON
// ========================================

function normalizeLesson(
  form: LessonFormData
): LessonFormData {
  const normalizeList = (
    items: string[]
  ) =>
    items
      .map((item) => item.trim())
      .filter(Boolean);

  return {
    content: form.content.trim(),

    shortNotes: normalizeList(
      form.shortNotes
    ),

    keyPoints: normalizeList(
      form.keyPoints
    ),

    importantFacts: normalizeList(
      form.importantFacts
    ),

    sourceType: form.sourceType,

    sources: form.sources.map(
      (source) => ({
        title: source.title.trim(),

        ...(source.url?.trim()
          ? {
              url: source.url.trim(),
            }
          : {}),

        ...(source.page !== undefined
          ? {
              page: source.page,
            }
          : {}),
      })
    ),
  };
}

// ========================================
// VALIDATION
// ========================================

function validateLesson(
  form: LessonFormData
): string {
  for (
    let index = 0;
    index < form.sources.length;
    index++
  ) {
    const source = form.sources[index];

    if (!source.title.trim()) {
      return `Source ${index + 1}: Title is required.`;
    }

    if (source.url?.trim()) {
      try {
        const url = new URL(source.url);

        if (
          !["http:", "https:"].includes(
            url.protocol
          )
        ) {
          return `Source ${index + 1}: Use an HTTP or HTTPS URL.`;
        }
      } catch {
        return `Source ${index + 1}: Invalid URL.`;
      }
    }

    if (
      source.page !== undefined &&
      (
        !Number.isInteger(source.page) ||
        source.page < 1
      )
    ) {
      return `Source ${index + 1}: Invalid page number.`;
    }
  }

  return "";
}

// ========================================
// MAIN HOOK
// ========================================

export function useLessonEditor(
  topicId?: string
) {
  const [topic, setTopic] =
    useState<AdminTopicDetails | null>(
      null
    );

  const [form, setForm] =
    useState<LessonFormData>(
      createEmptyLesson
    );

  const [original, setOriginal] =
    useState<LessonFormData>(
      createEmptyLesson
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [saveStatus, setSaveStatus] =
    useState<LessonSaveStatus>("idle");

  const [lastSavedAt, setLastSavedAt] =
    useState<string | null>(null);

  const [revision, setRevision] =
    useState(0);

  const savingRef = useRef(false);

  const activeTopicRef = useRef(topicId);

  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const saving = saveStatus === "saving";

  // ========================================
  // DIRTY STATE
  // ========================================

  const isDirty = useMemo(
    () =>
      JSON.stringify(form) !==
      JSON.stringify(original),
    [form, original]
  );

  // ========================================
  // LOAD LESSON
  // ========================================

  useEffect(() => {
    const controller =
      new AbortController();

    activeTopicRef.current = topicId;

    const loadLesson = async () => {
      setLoading(true);
      setError("");
      setActionError("");
      setNotice("");
      setTopic(null);
      setSaveStatus("idle");
      setLastSavedAt(null);
      setForm(createEmptyLesson());
      setOriginal(createEmptyLesson());

      if (!topicId) {
        setError("Topic ID is missing.");
        setLoading(false);
        return;
      }

      try {
        const data =
          await getAdminTopicById(
            topicId,
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        const lesson =
          createLessonForm(data);

        setTopic(data);
        setForm(lesson);
        setOriginal(lesson);

        setLastSavedAt(
          data.updatedAt || null
        );

      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            getApiError(
              error,
              "Unable to load lesson."
            )
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadLesson();

    return () => controller.abort();

  }, [topicId, revision]);

  // ========================================
  // UPDATE FORM FIELD
  // ========================================

  const updateField = useCallback(
    <K extends keyof LessonFormData>(
      key: K,
      value: LessonFormData[K]
    ) => {
      if (savingRef.current) return;

      setForm((previous) => ({
        ...previous,
        [key]: value,
      }));

      setActionError("");
      setNotice("");
      setSaveStatus("idle");
    },
    []
  );

  // ========================================
  // SAVE DRAFT
  // ========================================

  const saveDraft = useCallback(
    async (): Promise<boolean> => {
      if (
        !topicId ||
        !topic ||
        loading ||
        savingRef.current
      ) {
        return false;
      }

      if (!isDirty) {
        setNotice("No changes to save.");
        return true;
      }

      const validationError =
        validateLesson(form);

      if (validationError) {
        setActionError(validationError);
        return false;
      }

      if (
        topic.status === "published" ||
        topic.verificationStatus ===
          "verified"
      ) {
        const confirmed = window.confirm(
          "Saving this lesson will move it to draft " +
          "and reset verification. Continue?"
        );

        if (!confirmed) return false;
      }

      savingRef.current = true;

      setSaveStatus("saving");
      setActionError("");
      setNotice("");

      try {
        const payload =
          normalizeLesson(form);

        const response =
          await saveAdminLesson(
            topicId,
            payload
          );

        if (
          !mountedRef.current ||
          activeTopicRef.current !== topicId
        ) {
          return true;
        }

        // Preserve populated subject data.
        // PATCH response may contain subject ID.

        const updatedTopic:
          AdminTopicDetails = {
            ...topic,

            content: response.data.content,
            shortNotes: response.data.shortNotes,
            keyPoints: response.data.keyPoints,
            importantFacts:
              response.data.importantFacts,

            sources: response.data.sources,
            sourceType: response.data.sourceType,

            status: response.data.status,
            verificationStatus:
              response.data.verificationStatus,

            updatedAt: response.data.updatedAt,
          };

        const savedForm =
          createLessonForm(updatedTopic);

        setTopic(updatedTopic);
        setForm(savedForm);
        setOriginal(savedForm);

        setLastSavedAt(
          updatedTopic.updatedAt
        );

        setSaveStatus("saved");

        setNotice(
          response.message ||
          "Lesson saved successfully."
        );

        return true;

      } catch (error) {
        if (
          mountedRef.current &&
          activeTopicRef.current === topicId
        ) {
          setSaveStatus("error");

          setActionError(
            getApiError(
              error,
              "Unable to save lesson."
            )
          );
        }

        return false;

      } finally {
        savingRef.current = false;
      }
    },
    [
      topicId,
      topic,
      form,
      isDirty,
      loading,
    ]
  );

  // ========================================
  // BROWSER REFRESH / CLOSE PROTECTION
  // ========================================

  useEffect(() => {
    if (!isDirty && !saving) return;

    const handleBeforeUnload = (
      event: BeforeUnloadEvent
    ) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener(
      "beforeunload",
      handleBeforeUnload
    );

    return () => {
      window.removeEventListener(
        "beforeunload",
        handleBeforeUnload
      );
    };
  }, [isDirty, saving]);

  // ========================================
  // CTRL + S / CMD + S
  // ========================================

  useEffect(() => {
    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "s"
      ) {
        event.preventDefault();

        if (
          !event.repeat &&
          !saving &&
          !loading &&
          isDirty
        ) {
          void saveDraft();
        }
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [
    saveDraft,
    saving,
    loading,
    isDirty,
  ]);

  // ========================================
  // DISCARD CHANGES
  // ========================================

  const discardChanges = () => {
    if (savingRef.current) return;

    if (
      isDirty &&
      !window.confirm(
        "Discard all unsaved changes?"
      )
    ) {
      return;
    }

    setForm(original);
    setActionError("");
    setNotice("");
    setSaveStatus("idle");
  };

  // ========================================
  // RELOAD
  // ========================================

  const reload = () => {
    if (savingRef.current) return;

    if (
      isDirty &&
      !window.confirm(
        "Reloading will discard unsaved changes. Continue?"
      )
    ) {
      return;
    }

    setRevision(
      (previous) => previous + 1
    );
  };

  const wordCount = useMemo(
    () =>
      form.content.trim()
        ? form.content
            .trim()
            .split(/\s+/).length
        : 0,
    [form.content]
  );

  return {
    topic,
    form,

    loading,
    saving,
    isDirty,

    error,
    actionError,
    notice,

    saveStatus,
    lastSavedAt,

    wordCount,
    characterCount:
      form.content.length,

    updateField,
    saveDraft,
    discardChanges,
    reload,

    clearNotice: () => setNotice(""),

    clearActionError: () =>
      setActionError(""),
  };
}