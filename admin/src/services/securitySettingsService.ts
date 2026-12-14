import api from "./api";


import type {
SecuritySettingsData,
UpdateSecuritySettingsRequest,
} from "../types/securitySettings";

const BASE_URL =
"/admin/settings/security";

export async function getSecuritySettings(
signal?: AbortSignal
) {
const response = await api.get<{
success: boolean;
data: SecuritySettingsData;
}>(BASE_URL, { signal });

return response.data.data;
}

export async function updateSecuritySettings(
payload: UpdateSecuritySettingsRequest
) {
const response = await api.patch<{
success: boolean;
message: string;
data: SecuritySettingsData;
}>(BASE_URL, payload);

return response.data.data;
}