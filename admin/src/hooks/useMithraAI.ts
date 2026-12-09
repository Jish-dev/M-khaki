import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  getStudioSubjects,
  getStudioTopics,
} from "../services/lessonStudioService";

import {
  getAIStatus,
  generateAILesson,
  saveGeneratedLesson,
} from "../services/aiService";

import {
  getApiError,
} from "../services/api";

import type {
  AIStatus,
  AIReference,
  AIGenerationRequest,
  GeneratedLesson,
} from "../types/ai";

type Subjects = Awaited<
  ReturnType<typeof getStudioSubjects>
>;

type Topics = Awaited<
  ReturnType<typeof getStudioTopics>
>["data"];

function emptyReference(): AIReference {
  return {
    title: "",
    url: "",
    excerpt: "",
  };
}

export function useMithraAI() {
  const [status, setStatus] =
    useState<AIStatus | null>(null);

  const [subjects, setSubjects] =
    useState<Subjects>([]);

  const [topics, setTopics] =
    useState<Topics>([]);

  const [subjectId, setSubjectId] =
    useState("");

  const [topicId, setTopicId] =
    useState("");

  const [difficulty, setDifficulty] =
    useState<
      AIGenerationRequest["difficulty"]
    >("beginner");

  const [lessonLength, setLessonLength] =
    useState<
      AIGenerationRequest["lessonLength"]
    >("standard");

  const [questionCount, setQuestionCount] =
    useState(5);

  const [instructions, setInstructions] =
    useState("");

  const [references, setReferences] =
    useState<AIReference[]>([
      emptyReference(),
    ]);

  const [selectedSourceIds, setSelectedSourceIds] =
    useState<string[]>([]);

  const [includeManualReferences, setIncludeManualReferences] =
    useState(true);

  const manualReferenceCount =
    includeManualReferences ? references.length : 0;

  const totalReferenceCount =
    selectedSourceIds.length + manualReferenceCount;

  const maxLibrarySelection = Math.max(0, 5 - manualReferenceCount);

  const [generated, setGenerated] =
    useState<GeneratedLesson | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [topicsLoading, setTopicsLoading] =
    useState(false);

  const [generating, setGenerating] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [saved, setSaved] =
    useState(false);

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const lock = useRef(false);

  const generationController =
    useRef<AbortController | null>(null);

  const mounted = useRef(false);

  // ========================================
  // INITIAL LOAD
  // ========================================

  useEffect(() => {
    mounted.current = true;

    const controller =
      new AbortController();

    Promise.all([
      getAIStatus(controller.signal),

      getStudioSubjects(
        controller.signal
      ),
    ])
      .then(([aiStatus, subjectList]) => {
        if (controller.signal.aborted) return;

        setStatus(aiStatus);

        setSubjects(
          subjectList.filter(
            (subject) => subject.isActive
          )
        );
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setError(
            getApiError(
              error,
              "Unable to load Mithra AI."
            )
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      mounted.current = false;
      controller.abort();

      generationController.current?.abort();
    };
  }, []);

  // ========================================
  // LOAD SUBJECT TOPICS
  // ========================================

  useEffect(() => {
    const controller =
      new AbortController();

    setTopics([]);
    setTopicId("");

    if (!subjectId) {
      setTopicsLoading(false);
      return;
    }

    setTopicsLoading(true);

    const loadTopics = async () => {
      const allTopics: Topics = [];

      let page = 1;

      try {
        while (!controller.signal.aborted) {
          const response =
            await getStudioTopics(
              {
                subject: subjectId,
                search: "",
                status: "all",
                verificationStatus: "all",
                difficulty: "all",
                page,
                limit: 100,
              },
              controller.signal
            );

          allTopics.push(...response.data);

          if (
            !response.pagination.hasNextPage
          ) {
            break;
          }

          page++;
        }

        if (!controller.signal.aborted) {
          setTopics(allTopics);
        }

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
          setTopicsLoading(false);
        }
      }
    };

    void loadTopics();

    return () => controller.abort();
  }, [subjectId]);

  // ========================================
  // REFERENCE MANAGEMENT
  // ========================================

  const updateSelectedSources = (ids: string[]) => {
    if (lock.current) return;
    const uniqueIds = [...new Set(ids.map((id) => id.toLowerCase()))];
    if (uniqueIds.some((id) => !/^[a-f0-9]{24}$/.test(id))) {
      setError("Invalid source ID.");
      return;
    }
    if (uniqueIds.length > maxLibrarySelection) {
      setError("A maximum of five combined references is allowed.");
      return;
    }
    setSelectedSourceIds(uniqueIds);
    setError("");
  };

  const toggleManualReferences = (enabled: boolean) => {
    if (lock.current) return;
    if (enabled && references.length + selectedSourceIds.length > 5) {
      setError("Remove some library sources before enabling manual references.");
      return;
    }
    setIncludeManualReferences(enabled);
    setError("");
  };

  const addReference = () => {
    if (lock.current || !includeManualReferences) return;
    if (totalReferenceCount >= 5) {
      setError("A maximum of five combined references is allowed.");
      return;
    }
    setError("");

    setReferences((previous) =>
      previous.length + selectedSourceIds.length < 5
        ? [...previous, emptyReference()]
        : previous
    );
  };

  const removeReference = (
    index: number
  ) => {
    if (lock.current) return;

    setReferences((previous) =>
      previous.length > 1
        ? previous.filter(
            (_, i) => i !== index
          )
        : previous
    );
  };

  const updateReference = (
    index: number,
    patch: Partial<AIReference>
  ) => {
    if (lock.current) return;

    setReferences((previous) =>
      previous.map((reference, i) =>
        i === index
          ? { ...reference, ...patch }
          : reference
      )
    );
  };

  // ========================================
  // GENERATE
  // ========================================

  const generate = async () => {
    if (lock.current) return;

    setError("");
    setNotice("");

    if (!status?.configured) {
      setError("Configure the AI API key first.");
      return;
    }

    if (!topicId) {
      setError("Select a topic.");
      return;
    }

    const activeManualReferences = includeManualReferences ? references : [];
    const totalReferences = selectedSourceIds.length + activeManualReferences.length;

    if (totalReferences < 1 || totalReferences > 5) {
      setError("Select between one and five references in total.");
      return;
    }

    if (
      activeManualReferences.some(
        (reference) =>
          !reference.title.trim() ||
          reference.excerpt.trim().length < 30
      )
    ) {
      setError(
        "Each reference requires a title " +
        "and at least 30 characters of source text."
      );

      return;
    }

    for (const reference of activeManualReferences) {
      if (reference.title.trim().length > 300 || reference.excerpt.trim().length > 12000) {
        setError("Reference titles must not exceed 300 characters and excerpts must not exceed 12,000 characters.");
        return;
      }
      if (reference.page !== undefined && (!Number.isInteger(reference.page) || reference.page < 1)) {
        setError("Reference page must be a positive integer.");
        return;
      }
      if (reference.url?.trim()) {
        try {
          const url = new URL(reference.url.trim());
          if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new Error("Invalid URL");
        } catch {
          setError("Reference URLs must be valid HTTP or HTTPS URLs without credentials.");
          return;
        }
      }
    }

    if (
      generated &&
      !saved &&
      !window.confirm(
        "Replace the unsaved AI generation?"
      )
    ) {
      return;
    }

    lock.current = true;
    setGenerating(true);

    const controller =
      new AbortController();

    generationController.current =
      controller;

    try {
      const payload: AIGenerationRequest = {
        topicId,
        difficulty,
        lessonLength,
        questionCount,
        instructions: instructions.trim(),

        sourceIds: [...selectedSourceIds],

        references: activeManualReferences.map(
          (reference) => ({
            title: reference.title.trim(),

            excerpt:
              reference.excerpt.trim(),

            ...(reference.url?.trim()
              ? { url: reference.url.trim() }
              : {}),

            ...(reference.page !== undefined
              ? { page: reference.page }
              : {}),
          })
        ),
      };

      const result = await generateAILesson(
        payload,
        controller.signal
      );

      if (
        mounted.current &&
        !controller.signal.aborted
      ) {
        setGenerated(result);
        setSaved(false);

        setNotice(
          "AI content generated. Review before saving."
        );
      }

    } catch (error) {
      if (
        mounted.current &&
        !controller.signal.aborted
      ) {
        setError(
          getApiError(
            error,
            "AI generation failed."
          )
        );
      }

    } finally {
      lock.current = false;

      generationController.current = null;

      if (mounted.current) {
        setGenerating(false);
      }
    }
  };

  // ========================================
  // CANCEL GENERATION
  // ========================================

  const cancelGeneration = () => {
    generationController.current?.abort();

    setNotice(
      "Generation request cancelled locally. " +
      "The provider may still finish processing."
    );
  };

  // ========================================
  // SAVE DRAFT
  // ========================================

  const saveDraft = async () => {
    if (
      !generated ||
      saved ||
      lock.current
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Replace the existing lesson for ` +
      `"${generated.topicTitle}" with this AI draft? ` +
      `The lesson will become pending and unpublished.`
    );

    if (!confirmed) return;

    lock.current = true;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await saveGeneratedLesson(generated);

      if (mounted.current) {
        setSaved(true);

        setNotice(
          "AI draft saved successfully. " +
          "Manual verification is required."
        );
      }

    } catch (error) {
      if (mounted.current) {
        setError(
          getApiError(
            error,
            "Unable to save AI draft."
          )
        );
      }

    } finally {
      lock.current = false;

      if (mounted.current) {
        setSaving(false);
      }
    }
  };

  // ========================================
  // UNSAVED CONTENT PROTECTION
  // ========================================

  useEffect(() => {
    if (
      !generating &&
      !saving &&
      (!generated || saved)
    ) {
      return;
    }

    const beforeUnload = (
      event: BeforeUnloadEvent
    ) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener(
      "beforeunload",
      beforeUnload
    );

    return () => {
      window.removeEventListener(
        "beforeunload",
        beforeUnload
      );
    };
  }, [generated, saved, generating, saving]);

  return {
    status,
    subjects,
    topics,

    subjectId,
    setSubjectId,

    topicId,
    setTopicId,

    difficulty,
    setDifficulty,

    lessonLength,
    setLessonLength,

    questionCount,
    setQuestionCount,

    instructions,
    setInstructions,

    selectedSourceIds,
    updateSelectedSources,
    includeManualReferences,
    toggleManualReferences,
    manualReferenceCount,
    totalReferenceCount,
    maxLibrarySelection,

    references,
    addReference,
    removeReference,
    updateReference,

    generated,
    generating,
    saving,
    saved,
    loading,
    topicsLoading,

    error,
    notice,

    generate,
    cancelGeneration,
    saveDraft,

    busy: generating || saving,
  };
}