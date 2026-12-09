import axios from "axios";

import api from "./api";

import type {
  AdminAccount,
  AdminAccountResponse,
  UpdateAdminProfilePayload,
  UpdateAdminProfileResponse,
  ChangeAdminPasswordPayload,
  ChangeAdminPasswordResponse,
  AccountErrorResponse,
  AccountFieldErrors,
} from "../types/adminAccount";

// ========================================
// BASE URL
// ========================================

const BASE_URL = "/admin/account";

// ========================================
// GET ADMIN ACCOUNT
// ========================================

export async function getAdminAccount(
  signal?: AbortSignal
): Promise<AdminAccount> {
  const response =
    await api.get<AdminAccountResponse>(
      BASE_URL,
      {
        signal,
      }
    );

  return response.data.data;
}

// ========================================
// UPDATE ADMIN PROFILE
// ========================================

export async function updateAdminProfile(
  payload: UpdateAdminProfilePayload
): Promise<UpdateAdminProfileResponse> {
  const response =
    await api.patch<UpdateAdminProfileResponse>(
      `${BASE_URL}/profile`,
      payload
    );

  return response.data;
}

// ========================================
// CHANGE ADMIN PASSWORD
// ========================================

export async function changeAdminPassword(
  payload: ChangeAdminPasswordPayload
): Promise<ChangeAdminPasswordResponse> {
  const response =
    await api.patch<ChangeAdminPasswordResponse>(
      `${BASE_URL}/password`,
      payload
    );

  return response.data;
}

// ========================================
// NORMALIZE ACCOUNT ERRORS
// ========================================

export function getAccountError(
  error: unknown,
  fallback = "Something went wrong."
): {
  message: string;
  code?: string;
  status?: number;
  fieldErrors: AccountFieldErrors;
} {
  if (
    axios.isAxiosError<AccountErrorResponse>(
      error
    )
  ) {
    const data = error.response?.data;

    const fieldErrors: AccountFieldErrors =
      {};

    if (Array.isArray(data?.errors)) {
      for (const item of data.errors) {
        if (
          item.field &&
          !fieldErrors[item.field]
        ) {
          fieldErrors[item.field] =
            item.message;
        }
      }
    }

    return {
      message:
        data?.message ||
        fallback,

      code: data?.code,

      status: error.response?.status,

      fieldErrors,
    };
  }

  return {
    message: fallback,
    fieldErrors: {},
  };
}