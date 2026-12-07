import api from "./api";

import type {
  ApiResponse,
  SubjectsResponse,
  Subject,
  TopicsResponse,
  TopicDetails,
  LearningOverviewResponse,
  LearningRecordsResponse,
  ContinueLearningResponse,
  TopicProgressResponse,
  LearningActionResponse,
  SubjectProgressResponse,
} from "../types/knowledge";

// ========================================
// SUBJECT APIs
// ========================================

export const getSubjects = async () => {
  const response =
    await api.get<SubjectsResponse>(
      "/subjects"
    );

  return response.data;
};

export const getSubjectBySlug = async (
  slug: string
) => {
  const response =
    await api.get<ApiResponse<Subject>>(
      `/subjects/${encodeURIComponent(slug)}`
    );

  return response.data;
};

export const getSubjectTopics = async (
  slug: string
) => {
  const response =
    await api.get<TopicsResponse>(
      `/subjects/${encodeURIComponent(slug)}/topics`
    );

  return response.data;
};

// ========================================
// TOPIC APIs
// ========================================

export const getTopics = async () => {
  const response =
    await api.get<TopicsResponse>(
      "/topics"
    );

  return response.data;
};

export const searchTopics = async (
  query: string,
  signal?: AbortSignal
) => {
  const response =
    await api.get<TopicsResponse>(
      "/topics/search",
      {
        params: {
          q: query,
        },
        signal,
      }
    );

  return response.data;
};

export const getTopicById = async (
  topicId: string
) => {
  const response =
    await api.get<ApiResponse<TopicDetails>>(
      `/topics/${topicId}`
    );

  return response.data;
};

// ========================================
// LEARNING OVERVIEW
// ========================================

export const getLearningOverview = async () => {
  const response =
    await api.get<LearningOverviewResponse>(
      "/learning/overview"
    );

  return response.data;
};

export const getLearningProgress = async () => {
  const response =
    await api.get<LearningRecordsResponse>(
      "/learning/progress"
    );

  return response.data;
};

// ========================================
// BOOKMARKS
// ========================================

export const getBookmarks = async () => {
  const response =
    await api.get<LearningRecordsResponse>(
      "/learning/bookmarks"
    );

  return response.data;
};

export const updateBookmark = async (
  topicId: string,
  bookmarked: boolean
) => {
  const response =
    await api.patch<LearningActionResponse>(
      `/learning/topic/${topicId}/bookmark`,
      {
        bookmarked,
      }
    );

  return response.data;
};

// ========================================
// CONTINUE LEARNING
// ========================================

export const getContinueLearning = async () => {
  const response =
    await api.get<ContinueLearningResponse>(
      "/learning/continue"
    );

  return response.data;
};

// ========================================
// SUBJECT PROGRESS
// ========================================

export const getSubjectProgress = async (
  slug: string
) => {
  const response =
    await api.get<SubjectProgressResponse>(
      `/learning/subject/${encodeURIComponent(slug)}`
    );

  return response.data;
};

// ========================================
// INDIVIDUAL TOPIC PROGRESS
// ========================================

export const getTopicProgress = async (
  topicId: string
) => {
  const response =
    await api.get<TopicProgressResponse>(
      `/learning/topic/${topicId}`
    );

  return response.data;
};

// ========================================
// START LEARNING
// ========================================

export const startLearning = async (
  topicId: string
) => {
  const response =
    await api.post<LearningActionResponse>(
      `/learning/topic/${topicId}/start`
    );

  return response.data;
};

// ========================================
// UPDATE READING PROGRESS
// ========================================

export const updateReadingProgress = async (
  topicId: string,
  readingProgress: number
) => {
  const response =
    await api.patch<LearningActionResponse>(
      `/learning/topic/${topicId}/progress`,
      {
        readingProgress,
      }
    );

  return response.data;
};

// ========================================
// COMPLETE OR UNDO LESSON
// ========================================

export const updateLessonCompletion = async (
  topicId: string,
  completed: boolean
) => {
  const response =
    await api.patch<LearningActionResponse>(
      `/learning/topic/${topicId}/complete`,
      {
        completed,
      }
    );

  return response.data;
};