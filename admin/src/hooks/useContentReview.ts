import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import axios from "axios";

import {
  getReviewDetails,
  executeReviewAction,
} from "../services/verificationService";

import {
  calculateContentCompletion,
} from "../services/lessonStudioService";

import {
  REVIEW_CHECKLIST,
} from "../types/verification";

import type {
  ReviewAction,
} from "../types/verification";

import type {
  StudioTopicDetails,
} from "../types/lessonStudio";

// ========================================
// ERROR HANDLER
// ========================================

function getErrorMessage(
  error: unknown
): string {
  if (axios.isAxiosError(error)) {
    const message =
      error.response?.data?.message;

    if (typeof message === "string") {
      return message;
    }

    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong.";
}

// ========================================
// REVIEW HOOK
// ========================================

export function useContentReview(
  topicId?: string
) {
  const [topic, setTopic] =
    useState<StudioTopicDetails | null>(
      null
    );

  const [checkedItems, setCheckedItems] =
    useState<string[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [processingAction, setProcessingAction] =
    useState<ReviewAction | null>(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const actionLock = useRef(false);

  const activeTopicId = useRef(topicId);

  const requestId = useRef(0);

  // ========================================
  // LOAD TOPIC
  // ========================================

  useEffect(() => {
    activeTopicId.current = topicId;

    const controller =
      new AbortController();

    const currentRequest =
      ++requestId.current;

    setTopic(null);
    setCheckedItems([]);
    setError("");
    setActionError("");
    setNotice("");
    setLoading(true);

    const loadTopic = async () => {
      if (!topicId) {
        setError("Topic ID is missing.");
        setLoading(false);
        return;
      }

      try {
        const data =
          await getReviewDetails(
            topicId,
            controller.signal
          );

        if (
          controller.signal.aborted ||
          currentRequest !==
            requestId.current
        ) {
          return;
        }

        setTopic(data);

      } catch (error) {
        if (
          controller.signal.aborted ||
          currentRequest !==
            requestId.current
        ) {
          return;
        }

        setError(
          getErrorMessage(error)
        );

      } finally {
        if (
          !controller.signal.aborted &&
          currentRequest ===
            requestId.current
        ) {
          setLoading(false);
        }
      }
    };

    void loadTopic();

    return () => {
      controller.abort();
      requestId.current++;
      activeTopicId.current = undefined;
    };

  }, [topicId, refreshKey]);

  // ========================================
  // CHECKLIST
  // ========================================

  const toggleChecklist = (
    itemId: string
  ) => {
    if (actionLock.current) return;

    setCheckedItems((previous) =>
      previous.includes(itemId)
        ? previous.filter(
            (item) => item !== itemId
          )
        : [...previous, itemId]
    );
  };

  const checklistCompleted =
    REVIEW_CHECKLIST.every((item) =>
      checkedItems.includes(item.id)
    );

  const checklistPercentage =
    Math.round(
      (checkedItems.length /
        REVIEW_CHECKLIST.length) *
        100
    );

  // ========================================
  // CONTENT VALIDATION
  // ========================================

  const completion = topic
    ? calculateContentCompletion(topic)
    : null;

  const hasValidSources = Boolean(
    topic?.sources?.length &&
      topic.sources.every(
        (source) => source.title?.trim()
      )
  );

  const hasContent = Boolean(
    topic?.content?.trim()
  );

  const isVerified =
    topic?.verificationStatus ===
    "verified";

  const isPublished =
    topic?.status === "published";

  const isRejected =
    topic?.verificationStatus ===
    "rejected";

  const isSubjectActive =
    topic?.subject?.isActive === true;

  const busy =
    processingAction !== null;

  const canVerify = Boolean(
    topic &&
      !isVerified &&
      hasContent &&
      hasValidSources &&
      checklistCompleted &&
      !busy
  );

  const canPublish = Boolean(
    topic &&
      isVerified &&
      !isPublished &&
      hasContent &&
      hasValidSources &&
      isSubjectActive &&
      !busy
  );

  // ========================================
  // REFRESH
  // ========================================

  const refresh = useCallback(() => {
    if (actionLock.current) return;

    setRefreshKey(
      (previous) => previous + 1
    );
  }, []);

  // ========================================
  // EXECUTE ACTION
  // ========================================

  const runAction = async (
    action: ReviewAction
  ): Promise<boolean> => {
    if (
      !topic ||
      !topicId ||
      actionLock.current
    ) {
      return false;
    }

    if (
      action === "verify" &&
      !canVerify
    ) {
      setActionError(
        "Complete the verification checklist and required content."
      );

      return false;
    }

    if (
      action === "publish" &&
      !canPublish
    ) {
      setActionError(
        "Only verified lessons under active subjects can be published."
      );

      return false;
    }

    if (
      action === "unpublish" &&
      !isPublished
    ) {
      return false;
    }

    actionLock.current = true;

    setProcessingAction(action);
    setActionError("");
    setNotice("");

    const currentTopicId = topicId;

    const isCurrentTopic = () =>
      activeTopicId.current ===
      currentTopicId;

    let mutationSucceeded = false;

    try {
      // Recheck the current version before
      // changing verification/publication.

      const latest =
        await getReviewDetails(
          currentTopicId
        );

      if (!isCurrentTopic()) {
        return false;
      }

      if (
        latest.updatedAt !==
          topic.updatedAt ||
        latest.subject?.isActive !==
          topic.subject?.isActive
      ) {
        setTopic(latest);
        setCheckedItems([]);

        setActionError(
          "This lesson has changed. Review the latest content before continuing."
        );

        return false;
      }

      const response =
        await executeReviewAction(
          currentTopicId,
          action
        );

      mutationSucceeded = true;

      if (!isCurrentTopic()) {
        return true;
      }

      // Fetch populated topic details again.
      // Mutation response may contain only
      // the subject ObjectId.

      const updated =
        await getReviewDetails(
          currentTopicId
        );

      if (!isCurrentTopic()) {
        return true;
      }

      setTopic(updated);
      setCheckedItems([]);

      setNotice(
        response.message ||
          "Lesson updated successfully."
      );

      return true;

    } catch (error) {
      if (isCurrentTopic()) {
        if (mutationSucceeded) {
          setTopic(null);

          setError(
            "The action succeeded, but the updated lesson could not be loaded. Refresh before continuing."
          );
        } else {
          setActionError(
            getErrorMessage(error)
          );
        }
      }

      return false;

    } finally {
      actionLock.current = false;

      setProcessingAction(null);
    }
  };

  return {
    topic,
    loading,
    error,
    actionError,
    notice,

    completion,
    checkedItems,
    checklistCompleted,
    checklistPercentage,

    hasContent,
    hasValidSources,
    isVerified,
    isPublished,
    isRejected,
    isSubjectActive,

    canVerify,
    canPublish,

    busy,
    processingAction,

    toggleChecklist,
    runAction,
    refresh,
  };
}