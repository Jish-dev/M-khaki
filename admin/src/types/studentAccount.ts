
export interface StudentAccount {
  id: string;
  name: string;
  email: string;
  role: "student";
  profileImage: string;
  isActive: boolean;
  lastLogin: string | null;
  passwordChangedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// ========================================
// PROFILE MANAGEMENT
// ========================================

export interface StudentProfileForm {
  name: string;
  email: string;
  adminPassword: string;
}

export interface UpdateStudentProfilePayload {
  name?: string;
  email?: string;
  adminPassword?: string;
}

// ========================================
// ACCOUNT STATUS MANAGEMENT
// ========================================

export interface StudentStatusForm {
  isActive: boolean;
  adminPassword: string;
}

export interface UpdateStudentStatusPayload {
  isActive: boolean;
  adminPassword: string;
}

// ========================================
// PASSWORD RESET
// ========================================

export interface StudentPasswordForm {
  adminPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export type ResetStudentPasswordPayload =
  StudentPasswordForm;

// ========================================
// API RESPONSES
// ========================================

export interface StudentAccountResponse {
  success: boolean;
  message?: string;
  data: StudentAccount;
}

export interface UpdateStudentProfileResponse {
  success: boolean;
  message: string;
  data: StudentAccount;
}

export type StudentStatusCode =
  | "STUDENT_ACTIVATED"
  | "STUDENT_DEACTIVATED"
  | "STATUS_UNCHANGED";

export interface UpdateStudentStatusResponse {
  success: boolean;
  message: string;
  code: StudentStatusCode;

  data: {
    account: StudentAccount;
    sessionsRevoked: boolean;
    statusChanged: boolean;
  };
}

export interface ResetStudentPasswordResponse {
  success: boolean;
  message: string;
  code: "STUDENT_PASSWORD_RESET";

  data: {
    account: StudentAccount;
    passwordChangedAt: string;
    sessionsRevoked: boolean;
    requiresRelogin: boolean;
  };
}

// ========================================
// ERROR HANDLING
// ========================================

export interface StudentValidationError {
  field: string;
  message: string;
}

export interface StudentAccountErrorResponse {
  success: false;
  message: string;
  code?: string;
  errors?: StudentValidationError[];
}

export type StudentFieldErrors =
  Record<string, string>;

export interface StudentAccountErrorDetails {
  message: string;
  code?: string;
  status?: number;
  fieldErrors: StudentFieldErrors;
}

// ========================================
// UI STATES
// ========================================

export type StudentSaveStatus =
  | "idle"
  | "saving"
  | "success"
  | "error";

export type StudentAccountAction =
  | "profile"
  | "status"
  | "password";

export interface StudentActionState {
  status: StudentSaveStatus;
  message: string;
  errors: StudentFieldErrors;
}

// ========================================
// FORM HELPERS
// ========================================

export function createEmptyStudentProfileForm():
  StudentProfileForm {
  return {
    name: "",
    email: "",
    adminPassword: "",
  };
}

export function createStudentProfileForm(
  account: StudentAccount
): StudentProfileForm {
  return {
    name: account.name,
    email: account.email,
    adminPassword: "",
  };
}

export function createEmptyStudentStatusForm(
  isActive = true
): StudentStatusForm {
  return {
    isActive,
    adminPassword: "",
  };
}

export function createEmptyStudentPasswordForm():
  StudentPasswordForm {
  return {
    adminPassword: "",
    newPassword: "",
    confirmPassword: "",
  };
}

export function createStudentActionState():
  StudentActionState {
  return {
    status: "idle",
    message: "",
    errors: {},
  };
}
