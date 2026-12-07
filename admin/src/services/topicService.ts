import api from "./api";

import type {
  TopicFilters,
  TopicListResponse,
  TopicResponse,
  TopicFormData,
  UpdateTopicPayload,
} from "../types/topic";

import type {
  LessonFormData,
  LessonSaveResponse,
} from "../types/lesson";

const BASE_URL = "/admin/content/topics";

// ========================================
// GET PAGINATED TOPICS
// ========================================

export const getAdminTopics = async (
  filters: TopicFilters,
  page = 1,
  limit = 10,
  signal?: AbortSignal
): Promise<TopicListResponse> => {
  const params: Record<string, string | number> = {
    page,
    limit,
  };

  Object.entries(filters).forEach(([key, value]) => {
    const normalized = value.trim();

    if (normalized && normalized !== "all") {
      params[key] = normalized;
    }
  });

  const response = await api.get<TopicListResponse>(
    BASE_URL,
    { params, signal }
  );

  return response.data;
};

// ========================================
// GET TOPIC DETAILS
// ========================================

export const getAdminTopicById = async (
  id: string,
  signal?: AbortSignal
) => {
  const response = await api.get<TopicResponse>(
    `${BASE_URL}/${id}`,
    { signal }
  );

  return response.data.data;
};

// ========================================
// CREATE TOPIC
// ========================================

export const createAdminTopic = async (
  payload: TopicFormData
) => {
  const response = await api.post<TopicResponse>(
    BASE_URL,
    payload
  );

  return response.data;
};

// ========================================
// UPDATE TOPIC METADATA
// ========================================

export const updateAdminTopic = async (
  id: string,
  payload: UpdateTopicPayload
) => {
  const response = await api.patch<TopicResponse>(
    `${BASE_URL}/${id}`,
    payload
  );

  return response.data;
};

// ========================================
// SAVE LESSON CONTENT
// ========================================

export const saveAdminLesson = async (
  topicId: string,
  payload: LessonFormData
): Promise<LessonSaveResponse> => {
  const response =
    await api.patch<LessonSaveResponse>(
      `${BASE_URL}/${topicId}/content`,
      payload
    );

  return response.data;
};