
import axios from "axios";

import api from "./api";

import type {
  StudentAccount,
  StudentAccountResponse,
  UpdateStudentProfilePayload,
  UpdateStudentProfileResponse,
  UpdateStudentStatusPayload,
  UpdateStudentStatusResponse,
  ResetStudentPasswordPayload,
  ResetStudentPasswordResponse,
  StudentAccountErrorResponse,
  StudentAccountErrorDetails,
  StudentFieldErrors,
} from "../types/studentAccount";

// ========================================
// BASE API URL
// ========================================

const BASE_URL = "/admin/student-account";

// ========================================
// GET STUDENT ACCOUNT
// ========================================

export async function getStudentAccount(
  signal?: AbortSignal
): Promise<StudentAccount> {
  const response =
    await api.get<StudentAccountResponse>(
      BASE_URL,
      {
        signal,
      }
    );

  return response.data.data;
}

// ========================================
// UPDATE STUDENT PROFILE
// ========================================

export async function updateStudentProfile(
  payload: UpdateStudentProfilePayload
): Promise<UpdateStudentProfileResponse> {
  const response =
    await api.patch<UpdateStudentProfileResponse>(
      `${BASE_URL}/profile`,
      payload
    );

  return response.data;
}

// ========================================
// UPDATE STUDENT ACCOUNT STATUS
// ========================================

export async function updateStudentStatus(
  payload: UpdateStudentStatusPayload
): Promise<UpdateStudentStatusResponse> {
  const response =
    await api.patch<UpdateStudentStatusResponse>(
      `${BASE_URL}/status`,
      payload
    );

  return response.data;
}

// ========================================
// RESET STUDENT PASSWORD
// ========================================

export async function resetStudentPassword(
  payload: ResetStudentPasswordPayload
): Promise<ResetStudentPasswordResponse> {
  const response =
    await api.patch<ResetStudentPasswordResponse>(
      `${BASE_URL}/password`,
      payload
    );

  return response.data;
}

// ========================================
// ERROR HANDLING
// ========================================

export function getStudentAccountError(
  error: unknown,

  fallback =
    "Unable to complete the requested operation."
): StudentAccountErrorDetails {
  const fieldErrors: StudentFieldErrors = {};

  if (
    axios.isAxiosError<StudentAccountErrorResponse>(
      error
    )
  ) {
    const response = error.response;

    const data = response?.data;

    if (Array.isArray(data?.errors)) {
      for (const item of data.errors) {
        if (
          item &&
          typeof item.field === "string" &&
          typeof item.message === "string"
        ) {
          fieldErrors[item.field] =
            item.message;
        }
      }
    }

    // Network error

    if (!response) {
      return {
        message:
          error.code === "ECONNABORTED" ||
          error.code === "ETIMEDOUT"
            ? "Request timed out. Refresh the account before retrying."
            : "Unable to connect to the server. Please check your connection.",

        fieldErrors,
      };
    }

    // Rate limit error

    if (response.status === 429) {
      return {
        message:
          data?.message ||
          "Too many attempts. Please try again later.",

        code: data?.code,

        status: response.status,

        fieldErrors,
      };
    }

    // General API error

    return {
      message:
        typeof data?.message === "string"
          ? data.message
          : fallback,

      code: data?.code,

      status: response.status,

      fieldErrors,
    };
  }

  return {
    message: fallback,
    fieldErrors,
  };
}
