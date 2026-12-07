import api from "./api";

import type {
  AdminDashboardResponse,
  AdminDashboardData,
} from "../types/admin";

export const getAdminOverview = async (
  signal?: AbortSignal
): Promise<AdminDashboardData> => {
  const response =
    await api.get<AdminDashboardResponse>(
      "/admin/content/overview",
      {
        signal,
      }
    );

  if (
    !response.data.success ||
    !response.data.data?.overview
  ) {
    throw new Error(
      "Invalid dashboard response"
    );
  }

  return response.data.data;
};