import api from "./api";

import {
  getStudioLessonDetails,
} from "./lessonStudioService";

import type {
  ReviewAction,
  ReviewActionResponse,
  VerificationPayload,
} from "../types/verification";

import type {
  VerificationStatus,
} from "../types/lessonStudio";

const BASE_URL = "/admin/content/topics";

// ========================================
// GET REVIEW DETAILS
// ========================================

export const getReviewDetails = (
  topicId: string,
  signal?: AbortSignal
) => {
  return getStudioLessonDetails(
    topicId,
    signal
  );
};

// ========================================
// UPDATE VERIFICATION
// ========================================

export async function updateVerification(
  topicId: string,
  verificationStatus: VerificationStatus
) {
  const payload: VerificationPayload = {
    verificationStatus,
  };

  const response =
    await api.patch<ReviewActionResponse>(
      `${BASE_URL}/${topicId}/verification`,
      payload
    );

  return response.data;
}

// ========================================
// PUBLISH LESSON
// ========================================

export async function publishLesson(
  topicId: string
) {
  const response =
    await api.patch<ReviewActionResponse>(
      `${BASE_URL}/${topicId}/publish`
    );

  return response.data;
}

// ========================================
// UNPUBLISH LESSON
// ========================================

export async function unpublishLesson(
  topicId: string
) {
  const response =
    await api.patch<ReviewActionResponse>(
      `${BASE_URL}/${topicId}/unpublish`
    );

  return response.data;
}

// ========================================
// EXECUTE REVIEW ACTION
// ========================================

export async function executeReviewAction(
  topicId: string,
  action: ReviewAction
) {
  switch (action) {
    case "verify":
      return updateVerification(
        topicId,
        "verified"
      );

    case "reject":
      return updateVerification(
        topicId,
        "rejected"
      );

    case "reset":
      return updateVerification(
        topicId,
        "pending"
      );

    case "publish":
      return publishLesson(topicId);

    case "unpublish":
      return unpublishLesson(topicId);
  }
}