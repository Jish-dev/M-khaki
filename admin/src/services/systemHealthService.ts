import api from "./api";

import type {
  SystemHealthResponse,
} from "../types/systemHealth";

// ========================================
// GET SYSTEM HEALTH
// ========================================

export async function fetchSystemHealth(
  signal?: AbortSignal
) {
  const response =
    await api.get<SystemHealthResponse>(
      "/admin/settings/health",
      {
        signal,
        timeout: 15000,
      }
    );

  return response.data.data;
}