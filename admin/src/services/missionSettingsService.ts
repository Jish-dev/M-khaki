
import api from "./api";

import type {
  MissionSettingsData,
  MissionSettingsResponse,
  UpdateMissionSettingsRequest,
} from "../types/missionSettings";

// ========================================
// API ENDPOINT
// ========================================

const BASE_URL =
  "/admin/settings/mission";

// ========================================
// GET MISSION SETTINGS
// ========================================

export const getMissionSettings = async (
  signal?: AbortSignal
): Promise<MissionSettingsData> => {
  const response =
    await api.get<MissionSettingsResponse>(
      BASE_URL,
      {
        signal,
      }
    );

  return response.data.data;
};

// ========================================
// UPDATE MISSION SETTINGS
// ========================================

export const updateMissionSettings = async (
  payload: UpdateMissionSettingsRequest
): Promise<MissionSettingsData> => {
  const response =
    await api.patch<MissionSettingsResponse>(
      BASE_URL,
      payload
    );

  return response.data.data;
};
