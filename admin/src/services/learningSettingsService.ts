
import api from "./api";

import type {
  LearningSettingsData,
  LearningSettingsResponse,
  UpdateLearningSettingsRequest,
} from "../types/learningSettings";

// ========================================
// API ENDPOINT
// ========================================

const BASE_URL =
  "/admin/settings/learning";

// ========================================
// GET GLOBAL LEARNING SETTINGS
// ========================================

export async function getLearningSettings(
  signal?: AbortSignal
): Promise<LearningSettingsData> {
  const response =
    await api.get<LearningSettingsResponse>(
      BASE_URL,

      {
        signal,
      }
    );

  return response.data.data;
}

// ========================================
// UPDATE GLOBAL LEARNING SETTINGS
// ========================================

export async function updateLearningSettings(
  payload: UpdateLearningSettingsRequest
): Promise<LearningSettingsData> {
  const response =
    await api.patch<LearningSettingsResponse>(
      BASE_URL,

      payload
    );

  return response.data.data;
}
