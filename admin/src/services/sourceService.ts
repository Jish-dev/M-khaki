
import api from "./api";

import type {
  SourceFilters,
  SourceListResponse,
  SourceResponse,
  SourceOverviewData,
  SourceDetails,
  SourceSubject,
  SourceFormData,
  SourceVerificationPayload,
  SourceStatus,
  AISelectedReference,
} from "../types/source";

const BASE_URL = "/admin/sources";

// ========================================
// OVERVIEW
// ========================================

export async function getSourceOverview(
  signal?: AbortSignal
) {
  const response = await api.get<
    SourceResponse<SourceOverviewData>
  >(`${BASE_URL}/overview`, { signal });

  return response.data.data;
}

// ========================================
// LIST SOURCES
// ========================================

export async function getSources(
  filters: SourceFilters,
  signal?: AbortSignal
) {
  const params: Record<
    string,
    string | number
  > = {
    page: filters.page,
    limit: filters.limit,
  };

  Object.entries(filters).forEach(
    ([key, value]) => {
      if (
        typeof value === "string" &&
        value.trim() &&
        value !== "all"
      ) {
        params[key] = value.trim();
      }
    }
  );

  const response =
    await api.get<SourceListResponse>(
      BASE_URL,
      {
        params,
        signal,
      }
    );

  return response.data;
}

// ========================================
// SUBJECTS
// ========================================

export async function getSourceSubjects(
  signal?: AbortSignal
) {
  const response = await api.get<
    SourceResponse<SourceSubject[]>
  >("/admin/content/subjects", {
    signal,
  });

  return response.data.data;
}

// ========================================
// SOURCE DETAILS
// ========================================

export async function getSourceById(
  id: string,
  signal?: AbortSignal
) {
  const response = await api.get<
    SourceResponse<SourceDetails>
  >(`${BASE_URL}/${id}`, {
    signal,
  });

  return response.data.data;
}

// ========================================
// CREATE
// ========================================

export async function createSource(
  payload: SourceFormData
) {
  const response = await api.post<
    SourceResponse<SourceDetails>
  >(BASE_URL, payload);

  return response.data;
}

// ========================================
// UPDATE
// ========================================

export async function updateSource(
  id: string,
  payload: Partial<SourceFormData>
) {
  const response = await api.patch<
    SourceResponse<SourceDetails>
  >(`${BASE_URL}/${id}`, payload);

  return response.data;
}

// ========================================
// VERIFY
// ========================================

export async function verifySource(
  id: string,
  payload: SourceVerificationPayload
) {
  const response = await api.patch<
    SourceResponse<SourceDetails>
  >(`${BASE_URL}/${id}/verification`, payload);

  return response.data;
}

// ========================================
// ARCHIVE / RESTORE
// ========================================

export async function updateSourceStatus(
  id: string,
  status: SourceStatus
) {
  const response = await api.patch<
    SourceResponse<Partial<SourceDetails>>
  >(`${BASE_URL}/${id}/status`, {
    status,
  });

  return response.data;
}

// ========================================
// MITHRA AI SOURCE SELECTION
// ========================================

export async function getAISelectedSources(
  sourceIds: string[]
) {
  const response = await api.post<
    SourceResponse<AISelectedReference[]>
  >(`${BASE_URL}/ai-selection`, {
    sourceIds,
  });

  return response.data.data;
}
