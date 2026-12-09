
import axios from "axios";

import type {
  PublicPlatformConfig,
  PublicPlatformConfigResponse,
} from "../types/platform";

// ========================================
// PUBLIC PLATFORM API
// ========================================

const platformApi = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api/v1",

  timeout: 15000,

  headers: {
    Accept: "application/json",
  },
});

// ========================================
// GET PLATFORM CONFIGURATION
// ========================================

export async function getPublicPlatformConfig(
  signal?: AbortSignal
): Promise<PublicPlatformConfig> {
  const response =
    await platformApi.get<
      PublicPlatformConfigResponse
    >(
      "/platform/config",
      {
        signal,
      }
    );

  if (
    !response.data.success ||
    !response.data.data?.branding ||
    !response.data.data?.regional
  ) {
    throw new Error(
      "Invalid platform configuration."
    );
  }

  return response.data.data;
}
