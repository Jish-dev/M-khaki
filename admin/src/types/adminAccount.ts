// ========================================
// ADMIN ACCOUNT
// ========================================

export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  role: "admin";
  profileImage: string;
  isActive: boolean;

  lastLogin: string | null;
  passwordChangedAt: string | null;

  createdAt: string;
  updatedAt: string;
}

// ========================================
// PROFILE FORM
// ========================================

export interface AdminProfileForm {
  name: string;
  email: string;
  currentPassword: string;
}

// ========================================
// PROFILE UPDATE PAYLOAD
// ========================================

export interface UpdateAdminProfilePayload {
  name?: string;
  email?: string;
  currentPassword?: string;
}

// ========================================
// PASSWORD CHANGE FORM
// ========================================

export interface ChangeAdminPasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// ========================================
// API RESPONSES
// ========================================

export interface AdminAccountResponse {
  success: boolean;
  message?: string;
  data: AdminAccount;
}

export interface UpdateAdminProfileResponse {
  success: boolean;
  message: string;
  data: AdminAccount;
}

export interface ChangeAdminPasswordResponse {
  success: boolean;
  message: string;
  code: "PASSWORD_CHANGED";

  data: {
    account: AdminAccount;
    passwordChangedAt: string;
    requiresRelogin: boolean;
  };
}

// ========================================
// VALIDATION ERRORS
// ========================================

export interface AccountValidationError {
  field: string;
  message: string;
}

export interface AccountErrorResponse {
  success: false;
  message: string;
  code?: string;
  errors?: AccountValidationError[];
}

export type AccountFieldErrors = Record<
  string,
  string
>;

// ========================================
// PASSWORD REQUIREMENTS
// ========================================

export interface PasswordRequirement {
  id: string;
  label: string;
  satisfied: boolean;
}

// ========================================
// FORM STATUS
// ========================================

export type AccountSaveStatus =
  | "idle"
  | "saving"
  | "success"
  | "error";

// ========================================
// DEFAULT FORM VALUES
// ========================================

export const createEmptyProfileForm =
  (): AdminProfileForm => ({
    name: "",
    email: "",
    currentPassword: "",
  });

export const createEmptyPasswordForm =
  (): ChangeAdminPasswordPayload => ({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });