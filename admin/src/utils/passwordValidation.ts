import type {
  PasswordRequirement,
  ChangeAdminPasswordPayload,
  AccountFieldErrors,
} from "../types/adminAccount";

// ========================================
// PASSWORD POLICY
// ========================================

export const PASSWORD_POLICY = {
  minLength: 12,
  maxBytes: 72,
} as const;

const SPECIAL_CHARACTER_REGEX =
  /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/;

// ========================================
// UTF-8 BYTE LENGTH
// ========================================

export function getPasswordByteLength(
  password: string
): number {
  return new TextEncoder().encode(
    password
  ).length;
}

// ========================================
// PASSWORD REQUIREMENTS
// ========================================

export function getPasswordRequirements(
  password: string
): PasswordRequirement[] {
  return [
    {
      id: "length",
      label: "At least 12 characters",
      satisfied:
        password.length >=
        PASSWORD_POLICY.minLength,
    },
    {
      id: "uppercase",
      label: "One uppercase letter",
      satisfied: /[A-Z]/.test(password),
    },
    {
      id: "lowercase",
      label: "One lowercase letter",
      satisfied: /[a-z]/.test(password),
    },
    {
      id: "number",
      label: "One number",
      satisfied: /[0-9]/.test(password),
    },
    {
      id: "special",
      label: "One special character",
      satisfied:
        SPECIAL_CHARACTER_REGEX.test(
          password
        ),
    },
    {
      id: "bytes",
      label: "Within 72 UTF-8 bytes",
      satisfied:
        password.length > 0 &&
        getPasswordByteLength(password) <=
          PASSWORD_POLICY.maxBytes,
    },
  ];
}

// ========================================
// PASSWORD REQUIREMENTS SCORE
// ========================================

export function getPasswordScore(
  password: string
): number {
  return getPasswordRequirements(
    password
  ).filter(
    (requirement) =>
      requirement.satisfied
  ).length;
}

// ========================================
// VALIDATE PASSWORD FORM
// ========================================

export function validatePasswordForm(
  form: ChangeAdminPasswordPayload
): AccountFieldErrors {
  const errors: AccountFieldErrors = {};

  // Current password

  if (!form.currentPassword) {
    errors.currentPassword =
      "Current password is required.";
  } else if (
    getPasswordByteLength(
      form.currentPassword
    ) > PASSWORD_POLICY.maxBytes
  ) {
    errors.currentPassword =
      "Password exceeds the maximum supported length.";
  }

  // New password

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
      "New password is required.";
  } else if (failedRequirement) {
    errors.newPassword =
      `Required: ${failedRequirement.label}.`;
  } else if (
    form.currentPassword ===
    form.newPassword
  ) {
    errors.newPassword =
      "New password must be different from your current password.";
  }

  // Confirm password

  if (!form.confirmPassword) {
    errors.confirmPassword =
      "Please confirm your new password.";
  } else if (
    getPasswordByteLength(
      form.confirmPassword
    ) > PASSWORD_POLICY.maxBytes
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