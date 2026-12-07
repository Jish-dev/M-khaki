import api from "./api";

import type {
  StudioFilters,
  StudioOverviewResponse,
  StudioSubjectsResponse,
  StudioTopicsResponse,
  StudioTopicResponse,
  StudioTopicDetails,
  ContentCompletion,
} from "../types/lessonStudio";

const BASE_URL = "/admin/content";

// ========================================
// OVERVIEW STATISTICS
// ========================================

export const getStudioOverview = async (
  signal?: AbortSignal
) => {
  const response =
    await api.get<StudioOverviewResponse>(
      `${BASE_URL}/overview`,
      { signal }
    );

  return response.data.data.overview;
};

// ========================================
// SUBJECTS
// ========================================

export const getStudioSubjects = async (
  signal?: AbortSignal
) => {
  const response =
    await api.get<StudioSubjectsResponse>(
      `${BASE_URL}/subjects`,
      { signal }
    );

  return response.data.data;
};

// ========================================
// PAGINATED TOPICS
// ========================================

export const getStudioTopics = async (
  filters: StudioFilters,
  signal?: AbortSignal
) => {
  const params: Record<
    string,
    string | number
  > = {
    page: filters.page,
    limit: filters.limit,
  };

  if (filters.search.trim()) {
    params.search = filters.search.trim();
  }

  if (filters.subject !== "all") {
    params.subject = filters.subject;
  }

  if (filters.status !== "all") {
    params.status = filters.status;
  }

  if (
    filters.verificationStatus !== "all"
  ) {
    params.verificationStatus =
      filters.verificationStatus;
  }

  if (filters.difficulty !== "all") {
    params.difficulty = filters.difficulty;
  }

  const response =
    await api.get<StudioTopicsResponse>(
      `${BASE_URL}/topics`,
      {
        params,
        signal,
      }
    );

  return response.data;
};

// ========================================
// INDIVIDUAL LESSON DETAILS
// ========================================

export const getStudioLessonDetails =
  async (
    topicId: string,
    signal?: AbortSignal
  ) => {
    const response =
      await api.get<StudioTopicResponse>(
        `${BASE_URL}/topics/${topicId}`,
        { signal }
      );

    return response.data.data;
  };

// ========================================
// CONTENT COMPLETION CALCULATOR
// ========================================

export function calculateContentCompletion(
  topic: StudioTopicDetails
): ContentCompletion {
  const hasItems = (
    items?: string[]
  ): boolean => {
    return Boolean(
      items?.some(
        (item) =>
          typeof item === "string" &&
          item.trim().length > 0
      )
    );
  };

  const hasContent = Boolean(
    topic.content?.trim()
  );

  const hasShortNotes = hasItems(
    topic.shortNotes
  );

  const hasKeyPoints = hasItems(
    topic.keyPoints
  );

  const hasImportantFacts = hasItems(
    topic.importantFacts
  );

  const hasSources = Boolean(
    topic.sources?.some(
      (source) => source.title?.trim()
    )
  );

  const sections = [
    hasContent,
    hasShortNotes,
    hasKeyPoints,
    hasImportantFacts,
    hasSources,
  ];

  const completedSections =
    sections.filter(Boolean).length;

  const totalSections = sections.length;

  return {
    percentage: Math.round(
      (completedSections / totalSections) *
        100
    ),

    completedSections,
    totalSections,

    hasContent,
    hasShortNotes,
    hasKeyPoints,
    hasImportantFacts,
    hasSources,
  };
}