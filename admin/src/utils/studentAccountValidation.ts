
import {
  getPasswordByteLength,
  getPasswordRequirements,
} from "./passwordValidation";

import type {
  StudentAccount,
  StudentProfileForm,
  StudentStatusForm,
  StudentPasswordForm,
  StudentFieldErrors,
} from "../types/studentAccount";

// ========================================
// VALIDATE ADMIN PASSWORD
// ========================================

function validateAdminPassword(
  password: string
): string {
  if (!password) {
    return "Administrator password is required.";
  }

  if (getPasswordByteLength(password) > 72) {
    return "Password exceeds the maximum supported length.";
  }

  return "";
}

// ========================================
// VALIDATE STUDENT PROFILE
// ========================================

export function validateStudentProfile(
  form: StudentProfileForm,
  account: StudentAccount
): StudentFieldErrors {
  const errors: StudentFieldErrors = {};

  const name = form.name.trim();

  const email = form.email
    .trim()
    .toLowerCase();

  if (name.length < 2 || name.length > 100) {
    errors.name =
      "Name must contain 2 to 100 characters.";
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254
  ) {
    errors.email =
      "Enter a valid email address.";
  }

  const isEmailChanged =
    email !== account.email.toLowerCase();

  if (isEmailChanged) {
    const passwordError =
      validateAdminPassword(
        form.adminPassword
      );

    if (passwordError) {
      errors.adminPassword = passwordError;
    }
  }

  return errors;
}

// ========================================
// VALIDATE ACCOUNT STATUS
// ========================================

export function validateStudentStatus(
  form: StudentStatusForm,
  account: StudentAccount
): StudentFieldErrors {
  const errors: StudentFieldErrors = {};

  if (form.isActive === account.isActive) {
    errors.isActive =
      "Select a different account status.";
  }

  const passwordError =
    validateAdminPassword(
      form.adminPassword
    );

  if (passwordError) {
    errors.adminPassword = passwordError;
  }

  return errors;
}

// ========================================
// VALIDATE STUDENT PASSWORD RESET
// ========================================

export function validateStudentPassword(
  form: StudentPasswordForm
): StudentFieldErrors {
  const errors: StudentFieldErrors = {};

  const passwordError =
    validateAdminPassword(
      form.adminPassword
    );

  if (passwordError) {
    errors.adminPassword = passwordError;
  }

  const requirements =
    getPasswordRequirements(
      form.newPassword
    );

  const failedRequirement =
    requirements.find(
      (requirement) =>
        !requirement.satisfied
    );

  if (!form.newPassword) {
    errors.newPassword =
      "Enter a new student password.";
  } else if (failedRequirement) {
    errors.newPassword =
      failedRequirement.label;
  } else if (
    form.newPassword === form.adminPassword
  ) {
    errors.newPassword =
      "Student password must differ from the administrator password.";
  }

  if (!form.confirmPassword) {
    errors.confirmPassword =
      "Confirm the new password.";
  } else if (
    getPasswordByteLength(
      form.confirmPassword
    ) > 72
  ) {
    errors.confirmPassword =
      "Password exceeds the maximum supported length.";
  } else if (
    form.newPassword !==
    form.confirmPassword
  ) {
    errors.confirmPassword =
      "Passwords do not match.";
  }

  return errors;
}
