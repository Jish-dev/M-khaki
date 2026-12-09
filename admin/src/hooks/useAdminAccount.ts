import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useAuth } from "./useAuth";

import {
  getAdminAccount,
  updateAdminProfile,
  changeAdminPassword,
  getAccountError,
} from "../services/adminAccountService";

import {
  getPasswordRequirements,
  getPasswordScore,
  getPasswordByteLength,
  validatePasswordForm,
} from "../utils/passwordValidation";

import {
  createEmptyProfileForm,
  createEmptyPasswordForm,
} from "../types/adminAccount";

import type {
  AdminAccount,
  AdminProfileForm,
  ChangeAdminPasswordPayload,
  UpdateAdminProfilePayload,
  AccountFieldErrors,
  AccountSaveStatus,
} from "../types/adminAccount";

// ========================================
// PROFILE FORM HELPER
// ========================================

function createProfileForm(
  account: AdminAccount
): AdminProfileForm {
  return {
    name: account.name,
    email: account.email,
    currentPassword: "",
  };
}

// ========================================
// ADMIN ACCOUNT HOOK
// ========================================

export function useAdminAccount() {
  const { updateProfile } = useAuth();
  // ----------------------------------------
  // ACCOUNT STATE
  // ----------------------------------------

  const [account, setAccount] =
    useState<AdminAccount | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  // ----------------------------------------
  // PROFILE STATE
  // ----------------------------------------

  const [profileForm, setProfileForm] =
    useState<AdminProfileForm>(
      createEmptyProfileForm
    );

  const [profileStatus, setProfileStatus] =
    useState<AccountSaveStatus>("idle");

  const [profileErrors, setProfileErrors] =
    useState<AccountFieldErrors>({});

  const [profileMessage, setProfileMessage] =
    useState("");

  // ----------------------------------------
  // PASSWORD STATE
  // ----------------------------------------

  const [passwordForm, setPasswordForm] =
    useState<ChangeAdminPasswordPayload>(
      createEmptyPasswordForm
    );

  const [passwordStatus, setPasswordStatus] =
    useState<AccountSaveStatus>("idle");

  const [passwordErrors, setPasswordErrors] =
    useState<AccountFieldErrors>({});

  const [passwordMessage, setPasswordMessage] =
    useState("");

  const [requiresRelogin, setRequiresRelogin] =
    useState(false);

  // ----------------------------------------
  // REQUEST CONTROL
  // ----------------------------------------

  const mountedRef = useRef(false);

  const requestIdRef = useRef(0);

  const controllerRef =
    useRef<AbortController | null>(null);

  const mutationLockRef = useRef(false);

  const reloginRef = useRef(false);

  // ----------------------------------------
  // LOAD ACCOUNT
  // ----------------------------------------

  const loadAccount = useCallback(
    async (isRefresh = false) => {
      if (
        mutationLockRef.current ||
        reloginRef.current
      ) {
        return;
      }

      controllerRef.current?.abort();

      const controller =
        new AbortController();

      controllerRef.current = controller;

      const requestId =
        ++requestIdRef.current;

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const data =
          await getAdminAccount(
            controller.signal
          );

        if (
          !mountedRef.current ||
          controller.signal.aborted ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        setAccount(data);
        updateProfile(data);

        setProfileForm(
          createProfileForm(data)
        );

        setProfileErrors({});
        setProfileMessage("");
        setProfileStatus("idle");
      } catch (error) {
        if (
          !mountedRef.current ||
          controller.signal.aborted ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        const result = getAccountError(
          error,
          "Unable to load account information."
        );

        setError(result.message);
      } finally {
        if (
          mountedRef.current &&
          requestId === requestIdRef.current
        ) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [updateProfile]
  );

  // ----------------------------------------
  // INITIAL LOAD
  // ----------------------------------------

  useEffect(() => {
    mountedRef.current = true;

    void loadAccount();

    return () => {
      mountedRef.current = false;

      requestIdRef.current += 1;

      controllerRef.current?.abort();
    };
  }, [loadAccount]);

  // ----------------------------------------
  // PROFILE DERIVED STATE
  // ----------------------------------------

  const isEmailChanged = useMemo(() => {
    if (!account) return false;

    return (
      profileForm.email
        .trim()
        .toLowerCase() !==
      account.email.toLowerCase()
    );
  }, [account, profileForm.email]);

  const isNameChanged = useMemo(() => {
    if (!account) return false;

    return (
      profileForm.name.trim() !==
      account.name
    );
  }, [account, profileForm.name]);

  const isProfileDirty =
    isNameChanged || isEmailChanged;

  const isPasswordDirty =
    Boolean(
      passwordForm.currentPassword ||
      passwordForm.newPassword ||
      passwordForm.confirmPassword
    );

  const isSavingProfile =
    profileStatus === "saving";

  const isChangingPassword =
    passwordStatus === "saving";

  const isBusy =
    loading ||
    refreshing ||
    isSavingProfile ||
    isChangingPassword ||
    requiresRelogin;

  // ----------------------------------------
  // PASSWORD DERIVED STATE
  // ----------------------------------------

  const passwordRequirements = useMemo(
    () =>
      getPasswordRequirements(
        passwordForm.newPassword
      ),
    [passwordForm.newPassword]
  );

  const passwordScore = useMemo(
    () =>
      getPasswordScore(
        passwordForm.newPassword
      ),
    [passwordForm.newPassword]
  );

  const passwordsMatch =
    passwordForm.confirmPassword.length > 0 &&
    passwordForm.newPassword ===
      passwordForm.confirmPassword;

  const canSaveProfile =
    Boolean(account) &&
    isProfileDirty &&
    !isBusy;

  const canChangePassword =
    Boolean(account) &&
    !isBusy &&
    Object.keys(
      validatePasswordForm(passwordForm)
    ).length === 0;

  // ----------------------------------------
  // UPDATE PROFILE FIELD
  // ----------------------------------------

  const updateProfileField = useCallback(
    (
      field: keyof AdminProfileForm,
      value: string
    ) => {
      if (
        mutationLockRef.current ||
        reloginRef.current
      ) {
        return;
      }

      setProfileForm((previous) => ({
        ...previous,
        [field]: value,
      }));

      setProfileErrors((previous) => {
        const next = { ...previous };

        delete next[field];

        return next;
      });

      setProfileMessage("");
      setProfileStatus("idle");
    },
    []
  );

  // ----------------------------------------
  // UPDATE PASSWORD FIELD
  // ----------------------------------------

  const updatePasswordField = useCallback(
    (
      field: keyof ChangeAdminPasswordPayload,
      value: string
    ) => {
      if (
        mutationLockRef.current ||
        reloginRef.current
      ) {
        return;
      }

      setPasswordForm((previous) => ({
        ...previous,
        [field]: value,
      }));

      setPasswordErrors((previous) => {
        const next = { ...previous };

        delete next[field];

        if (field === "newPassword") {
          delete next.confirmPassword;
        }

        if (field === "currentPassword") {
          delete next.newPassword;
        }

        return next;
      });

      setPasswordMessage("");
      setPasswordStatus("idle");
    },
    []
  );

  // ----------------------------------------
  // RESET PROFILE FORM
  // ----------------------------------------

  const resetProfileForm = useCallback(
    () => {
      if (
        mutationLockRef.current ||
        reloginRef.current
      ) {
        return;
      }

      setProfileForm(
        account
          ? createProfileForm(account)
          : createEmptyProfileForm()
      );

      setProfileErrors({});
      setProfileMessage("");
      setProfileStatus("idle");
    },
    [account]
  );

  // ----------------------------------------
  // RESET PASSWORD FORM
  // ----------------------------------------

  const resetPasswordForm = useCallback(
    () => {
      if (
        mutationLockRef.current ||
        reloginRef.current
      ) {
        return;
      }

      setPasswordForm(
        createEmptyPasswordForm()
      );

      setPasswordErrors({});
      setPasswordMessage("");
      setPasswordStatus("idle");
    },
    []
  );

  // ----------------------------------------
  // SAVE ADMIN PROFILE
  // ----------------------------------------

  const saveProfile = async (): Promise<boolean> => {
    if (
      !account ||
      !isProfileDirty ||
      isBusy ||
      mutationLockRef.current ||
      reloginRef.current
    ) {
      return false;
    }

    const errors: AccountFieldErrors = {};

    const name = profileForm.name.trim();

    const email = profileForm.email
      .trim()
      .toLowerCase();

    if (
      name.length < 2 ||
      name.length > 100
    ) {
      errors.name =
        "Name must contain 2 to 100 characters.";
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email
      ) ||
      email.length > 254
    ) {
      errors.email =
        "Enter a valid email address.";
    }

    if (isEmailChanged) {
      if (!profileForm.currentPassword) {
        errors.currentPassword =
          "Current password is required to change your email.";
      } else if (
        getPasswordByteLength(
          profileForm.currentPassword
        ) > 72
      ) {
        errors.currentPassword =
          "Password exceeds the maximum supported length.";
      }
    }

    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      setProfileStatus("error");

      return false;
    }

    const payload: UpdateAdminProfilePayload =
      {};

    if (isNameChanged) {
      payload.name = name;
    }

    if (isEmailChanged) {
      payload.email = email;

      payload.currentPassword =
        profileForm.currentPassword;
    }

    mutationLockRef.current = true;

    setProfileStatus("saving");
    setProfileErrors({});
    setProfileMessage("");

    try {
      const response =
        await updateAdminProfile(payload);

      if (!mountedRef.current) {
        return true;
      }

      setAccount(response.data);
      updateProfile(response.data);

      setProfileForm(
        createProfileForm(response.data)
      );

      setProfileStatus("success");

      setProfileMessage(
        response.message ||
          "Profile updated successfully."
      );

      return true;
    } catch (error) {
      if (!mountedRef.current) {
        return false;
      }

      const result = getAccountError(
        error,
        "Unable to update profile."
      );

      setProfileStatus("error");

      setProfileMessage(result.message);

      setProfileErrors(result.fieldErrors);

      return false;
    } finally {
      mutationLockRef.current = false;
    }
  };

  // ----------------------------------------
  // SUBMIT PASSWORD CHANGE
  // ----------------------------------------

  const submitPasswordChange =
    async (): Promise<boolean> => {
      if (
        !account ||
        isBusy ||
        mutationLockRef.current ||
        reloginRef.current
      ) {
        return false;
      }

      const errors =
        validatePasswordForm(passwordForm);

      if (Object.keys(errors).length > 0) {
        setPasswordErrors(errors);
        setPasswordStatus("error");

        return false;
      }

      mutationLockRef.current = true;

      setPasswordStatus("saving");
      setPasswordErrors({});
      setPasswordMessage("");

      try {
        const response =
          await changeAdminPassword(
            passwordForm
          );

        reloginRef.current = true;

        if (!mountedRef.current) {
          return true;
        }

        setAccount(response.data.account);

        setPasswordForm(
          createEmptyPasswordForm()
        );

        setProfileForm((previous) => ({
          ...previous,
          currentPassword: "",
        }));

        setPasswordStatus("success");

        setPasswordMessage(
          response.message ||
            "Password changed successfully."
        );

        setRequiresRelogin(true);

        return true;
      } catch (error) {
        if (!mountedRef.current) {
          return false;
        }

        const result = getAccountError(
          error,
          "Unable to change password."
        );

        setPasswordStatus("error");

        setPasswordMessage(result.message);

        setPasswordErrors(
          result.fieldErrors
        );

        return false;
      } finally {
        mutationLockRef.current = false;
      }
    };

  // ----------------------------------------
  // REFRESH ACCOUNT
  // ----------------------------------------

  const refresh = useCallback(async () => {
    if (
      isProfileDirty ||
      isPasswordDirty ||
      isBusy
    ) {
      return;
    }

    await loadAccount(true);
  }, [
    isProfileDirty,
    isPasswordDirty,
    isBusy,
    loadAccount,
  ]);

  // ----------------------------------------
  // RETURN HOOK
  // ----------------------------------------

  return {
    // Account
    account,
    loading,
    refreshing,
    error,
    refresh,

    // Profile
    profileForm,
    profileStatus,
    profileErrors,
    profileMessage,

    isNameChanged,
    isEmailChanged,
    isProfileDirty,
    isSavingProfile,
    canSaveProfile,

    updateProfileField,
    resetProfileForm,
    saveProfile,

    // Password
    passwordForm,
    passwordStatus,
    passwordErrors,
    passwordMessage,

    passwordRequirements,
    passwordScore,
    passwordsMatch,

    isPasswordDirty,
    isChangingPassword,
    canChangePassword,

    updatePasswordField,
    resetPasswordForm,
    submitPasswordChange,

    // Security
    requiresRelogin,
    isBusy,
  };
}