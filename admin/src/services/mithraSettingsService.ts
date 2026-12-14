
import api from "./api";

import type {
  MithraSettingsData,
  UpdateMithraSettingsRequest,
  MithraConnectionResult,
} from "../types/mithraSettings";

const BASE_URL = "/admin/settings/mithra";

export async function getMithraSettings(
  signal?: AbortSignal
) {
  const response = await api.get<{
    success: boolean;
    data: MithraSettingsData;
  }>(BASE_URL, { signal });

  return response.data.data;
}

export async function updateMithraSettings(
  payload: UpdateMithraSettingsRequest
) {
  const response = await api.patch<{
    success: boolean;
    message: string;
    data: MithraSettingsData;
  }>(BASE_URL, payload);

  return response.data.data;
}

export async function testMithraConnection() {
  const response = await api.post<{
    success: boolean;
    data: MithraConnectionResult;
  }>(`${BASE_URL}/test-connection`);

  return response.data.data;
}
