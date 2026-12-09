
import api from "./api";
import axios from "axios";

import type {
  GeneralSettingsResponse,
  PlatformSettings,
  UpdateGeneralSettingsPayload,
  PublicPlatformConfig,
  PublicPlatformConfigResponse,
} from "../types/settings";

const BASE_URL =
  "/admin/settings/general";

// ========================================
// GET SETTINGS
// ========================================

export async function getGeneralSettings(
  signal?: AbortSignal
): Promise<PlatformSettings> {
  const response =
    await api.get<GeneralSettingsResponse>(
      BASE_URL,
      {
        signal,
      }
    );

  return response.data.data;
}

// ========================================
// UPDATE SETTINGS
// ========================================

export async function updateGeneralSettings(
  payload: UpdateGeneralSettingsPayload
): Promise<GeneralSettingsResponse> {
  const response =
    await api.patch<GeneralSettingsResponse>(
      BASE_URL,
      payload
    );

  return response.data;
}


const publicPlatformApi = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api/v1",

  timeout: 15000,

  headers: {
    Accept: "application/json",
  },
});

// ========================================
// PUBLIC PLATFORM CONFIGURATION
// ========================================

export async function getPublicPlatformConfig(
  signal?: AbortSignal
): Promise<PublicPlatformConfig> {
  const response =
    await publicPlatformApi.get<
      PublicPlatformConfigResponse
    >(
      "/platform/config",

      {
        signal,
      }
    );

  return response.data.data;
}
