import api from "./api";

import type {
  AdminSubject,
  Subject,
  SubjectFormData,
  UpdateSubjectPayload,
  SubjectListResponse,
  SubjectResponse,
} from "../types/subject";

const BASE_URL =
  "/admin/content/subjects";

// ========================================
// GET ALL SUBJECTS
// ========================================

export const getAdminSubjects = async (
  signal?: AbortSignal
): Promise<AdminSubject[]> => {
  const response =
    await api.get<SubjectListResponse>(
      BASE_URL,
      { signal }
    );

  if (
    !response.data.success ||
    !Array.isArray(response.data.data)
  ) {
    throw new Error(
      "Unable to load subjects."
    );
  }

  return response.data.data;
};

// ========================================
// GET SINGLE SUBJECT
// ========================================

export const getAdminSubjectById = async (
  id: string
): Promise<Subject> => {
  const response =
    await api.get<SubjectResponse>(
      `${BASE_URL}/${id}`
    );

  if (
    !response.data.success ||
    !response.data.data
  ) {
    throw new Error(
      "Subject not found."
    );
  }

  return response.data.data;
};

// ========================================
// CREATE SUBJECT
// ========================================

export const createAdminSubject = async (
  payload: SubjectFormData
): Promise<Subject> => {
  const response =
    await api.post<SubjectResponse>(
      BASE_URL,
      payload
    );

  if (
    !response.data.success ||
    !response.data.data
  ) {
    throw new Error(
      response.data.message ||
      "Unable to create subject."
    );
  }

  return response.data.data;
};

// ========================================
// UPDATE SUBJECT
// ========================================

export const updateAdminSubject = async (
  id: string,
  payload: UpdateSubjectPayload
): Promise<Subject> => {
  const response =
    await api.patch<SubjectResponse>(
      `${BASE_URL}/${id}`,
      payload
    );

  if (
    !response.data.success ||
    !response.data.data
  ) {
    throw new Error(
      response.data.message ||
      "Unable to update subject."
    );
  }

  return response.data.data;
};

// ========================================
// UPDATE ACTIVE STATUS
// ========================================

export const updateSubjectStatus = async (
  id: string,
  isActive: boolean
): Promise<Subject> => {
  return updateAdminSubject(
    id,
    { isActive }
  );
};