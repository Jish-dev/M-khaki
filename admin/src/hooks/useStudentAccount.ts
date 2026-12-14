
import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";

import {
  getStudentAccount,
  updateStudentProfile,
  updateStudentStatus,
  resetStudentPassword,
  getStudentAccountError,
} from "../services/studentAccountService";

import {
  validateStudentProfile,
  validateStudentStatus,
  validateStudentPassword,
} from "../utils/studentAccountValidation";

import {
  getPasswordRequirements,
  getPasswordScore,
} from "../utils/passwordValidation";

import {
  createEmptyStudentProfileForm,
  createStudentProfileForm,
  createEmptyStudentStatusForm,
  createEmptyStudentPasswordForm,
  createStudentActionState,
} from "../types/studentAccount";

import type {
  StudentAccount,
  StudentProfileForm,
  StudentStatusForm,
  StudentPasswordForm,
  StudentActionState,
  UpdateStudentProfilePayload,
} from "../types/studentAccount";

// ========================================
// STUDENT ACCOUNT HOOK
// ========================================

export function useStudentAccount() {
  // ========================================
  // ACCOUNT STATE
  // ========================================

  const [account, setAccount] =
    useState<StudentAccount | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [requiresRefresh, setRequiresRefresh] =
    useState(false);

  // ========================================
  // PROFILE STATE
  // ========================================

  const [profileForm, setProfileForm] =
    useState<StudentProfileForm>(
      createEmptyStudentProfileForm
    );

  const [profileAction, setProfileAction] =
    useState<StudentActionState>(
      createStudentActionState
    );

  // ========================================
  // ACCOUNT STATUS STATE
  // ========================================

  const [statusForm, setStatusForm] =
    useState<StudentStatusForm>(
      () => createEmptyStudentStatusForm()
    );

  const [statusAction, setStatusAction] =
    useState<StudentActionState>(
      createStudentActionState
    );

  const [
    isStatusConfirmationOpen,
    setIsStatusConfirmationOpen,
  ] = useState(false);

  // ========================================
  // PASSWORD RESET STATE
  // ========================================

  const [passwordForm, setPasswordForm] =
    useState<StudentPasswordForm>(
      createEmptyStudentPasswordForm
    );

  const [passwordAction, setPasswordAction] =
    useState<StudentActionState>(
      createStudentActionState
    );

  const [
    isPasswordConfirmationOpen,
    setIsPasswordConfirmationOpen,
  ] = useState(false);

  // ========================================
  // REQUEST CONTROL
  // ========================================

  const mountedRef = useRef(false);

  const requestIdRef = useRef(0);

  const controllerRef =
    useRef<AbortController | null>(null);

  const mutationLockRef = useRef(false);

  const loadLockRef = useRef(false);

  const refreshRequiredRef = useRef(false);

  // ========================================
  // SYNCHRONIZE ACCOUNT
  // ========================================

  const synchronizeAccount = useCallback(
    (data: StudentAccount) => {
      setAccount(data);

      setProfileForm(
        createStudentProfileForm(data)
      );

      setStatusForm(
        createEmptyStudentStatusForm(
          data.isActive
        )
      );

      setPasswordForm(
        createEmptyStudentPasswordForm()
      );

      setIsStatusConfirmationOpen(false);

      setIsPasswordConfirmationOpen(false);
    },
    []
  );

  // ========================================
  // LOAD STUDENT ACCOUNT
  // ========================================

  const loadAccount = useCallback(
    async (isRefresh = false) => {
      if (mutationLockRef.current) {
        return;
      }

      controllerRef.current?.abort();

      const controller =
        new AbortController();

      controllerRef.current = controller;

      const requestId =
        ++requestIdRef.current;

      loadLockRef.current = true;

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const data =
          await getStudentAccount(
            controller.signal
          );

        if (
          !mountedRef.current ||
          controller.signal.aborted ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        synchronizeAccount(data);

        setProfileAction(
          createStudentActionState()
        );

        setStatusAction(
          createStudentActionState()
        );

        setPasswordAction(
          createStudentActionState()
        );

        refreshRequiredRef.current = false;

        setRequiresRefresh(false);
      } catch (error) {
        if (
          !mountedRef.current ||
          controller.signal.aborted ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        const result =
          getStudentAccountError(
            error,
            "Unable to load student account."
          );

        setError(result.message);
      } finally {
        if (
          mountedRef.current &&
          requestId === requestIdRef.current
        ) {
          loadLockRef.current = false;

          setLoading(false);

          setRefreshing(false);
        }
      }
    },
    [synchronizeAccount]
  );

  // ========================================
  // INITIAL LOAD
  // ========================================

  useEffect(() => {
    mountedRef.current = true;

    void loadAccount();

    return () => {
      mountedRef.current = false;

      requestIdRef.current += 1;

      controllerRef.current?.abort();
    };
  }, [loadAccount]);

  // ========================================
  // PROFILE DERIVED STATE
  // ========================================

  const isNameChanged = useMemo(() => {
    if (!account) return false;

    return (
      profileForm.name.trim() !==
      account.name
    );
  }, [account, profileForm.name]);

  const isEmailChanged = useMemo(() => {
    if (!account) return false;

    return (
      profileForm.email
        .trim()
        .toLowerCase() !==
      account.email.toLowerCase()
    );
  }, [account, profileForm.email]);

  const isProfileDirty =
    isNameChanged ||
    isEmailChanged ||
    Boolean(profileForm.adminPassword);

  // ========================================
  // STATUS DERIVED STATE
  // ========================================

  const isStatusChanged =
    Boolean(account) &&
    statusForm.isActive !== account?.isActive;

  const isStatusDirty =
    isStatusChanged ||
    Boolean(statusForm.adminPassword);

  // ========================================
  // PASSWORD DERIVED STATE
  // ========================================

  const isPasswordDirty = Boolean(
    passwordForm.adminPassword ||
    passwordForm.newPassword ||
    passwordForm.confirmPassword
  );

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

  // ========================================
  // LOADING AND MUTATION STATES
  // ========================================

  const isSavingProfile =
    profileAction.status === "saving";

  const isUpdatingStatus =
    statusAction.status === "saving";

  const isResettingPassword =
    passwordAction.status === "saving";

  const isMutating =
    isSavingProfile ||
    isUpdatingStatus ||
    isResettingPassword;

  const isBusy =
    loading ||
    refreshing ||
    isMutating;

  const hasUnsavedChanges =
    isProfileDirty ||
    isStatusDirty ||
    isPasswordDirty;

  const isConfirmationOpen =
    isStatusConfirmationOpen ||
    isPasswordConfirmationOpen;

  // ========================================
  // FORM VALIDATION STATES
  // ========================================

  const canSaveProfile =
    Boolean(account) &&
    (isNameChanged || isEmailChanged) &&
    !isStatusDirty &&
    !isPasswordDirty &&
    !isConfirmationOpen &&
    !isBusy &&
    !requiresRefresh;

  const canUpdateStatus =
    account !== null &&
    isStatusChanged &&
    !isProfileDirty &&
    !isPasswordDirty &&
    !isBusy &&
    !requiresRefresh &&
    Object.keys(
      validateStudentStatus(
        statusForm,
        account
      )
    ).length === 0;

  const canResetPassword =
    Boolean(account) &&
    !isProfileDirty &&
    !isStatusDirty &&
    !isBusy &&
    !requiresRefresh &&
    Object.keys(
      validateStudentPassword(
        passwordForm
      )
    ).length === 0;

  // ========================================
  // REQUEST GUARDS
  // ========================================

  function isRequestBlocked() {
    return (
      !mountedRef.current ||
      mutationLockRef.current ||
      loadLockRef.current ||
      refreshRequiredRef.current
    );
  }

  // ========================================
  // UPDATE PROFILE FIELD
  // ========================================

  const updateProfileField = useCallback(
    (
      field: keyof StudentProfileForm,
      value: string
    ) => {
      if (
        mutationLockRef.current ||
        loadLockRef.current ||
        refreshRequiredRef.current ||
        isConfirmationOpen
      ) {
        return;
      }

      setProfileForm((previous) => ({
        ...previous,
        [field]: value,
      }));

      setProfileAction((previous) => {
        const errors = {
          ...previous.errors,
        };

        delete errors[field];

        if (field === "email") {
          delete errors.adminPassword;
        }

        return {
          status: "idle",
          message: "",
          errors,
        };
      });
    },
    [isConfirmationOpen]
  );

  // ========================================
  // UPDATE STATUS FIELD
  // ========================================

  const updateStatusField = useCallback(
    <K extends keyof StudentStatusForm>(
      field: K,
      value: StudentStatusForm[K]
    ) => {
      if (
        mutationLockRef.current ||
        loadLockRef.current ||
        refreshRequiredRef.current ||
        isConfirmationOpen
      ) {
        return;
      }

      setStatusForm((previous) => ({
        ...previous,
        [field]: value,
      }));

      setStatusAction((previous) => {
        const errors = {
          ...previous.errors,
        };

        delete errors[field];

        return {
          status: "idle",
          message: "",
          errors,
        };
      });
    },
    [isConfirmationOpen]
  );

  // ========================================
  // UPDATE PASSWORD FIELD
  // ========================================

  const updatePasswordField = useCallback(
    (
      field: keyof StudentPasswordForm,
      value: string
    ) => {
      if (
        mutationLockRef.current ||
        loadLockRef.current ||
        refreshRequiredRef.current ||
        isConfirmationOpen
      ) {
        return;
      }

      setPasswordForm((previous) => ({
        ...previous,
        [field]: value,
      }));

      setPasswordAction((previous) => {
        const errors = {
          ...previous.errors,
        };

        delete errors[field];

        if (field === "newPassword") {
          delete errors.confirmPassword;
        }

        if (field === "adminPassword") {
          delete errors.newPassword;
        }

        return {
          status: "idle",
          message: "",
          errors,
        };
      });
    },
    [isConfirmationOpen]
  );

  // ========================================
  // RESET PROFILE FORM
  // ========================================

  const resetProfileForm = useCallback(() => {
    if (
      mutationLockRef.current ||
      loadLockRef.current
    ) {
      return;
    }

    setProfileForm(
      account
        ? createStudentProfileForm(account)
        : createEmptyStudentProfileForm()
    );

    setProfileAction(
      createStudentActionState()
    );
  }, [account]);

  // ========================================
  // RESET STATUS FORM
  // ========================================

  const resetStatusForm = useCallback(() => {
    if (
      mutationLockRef.current ||
      loadLockRef.current
    ) {
      return;
    }

    setStatusForm(
      createEmptyStudentStatusForm(
        account?.isActive ?? true
      )
    );

    setStatusAction(
      createStudentActionState()
    );

    setIsStatusConfirmationOpen(false);
  }, [account]);

  // ========================================
  // RESET PASSWORD FORM
  // ========================================

  const resetPasswordForm = useCallback(() => {
    if (
      mutationLockRef.current ||
      loadLockRef.current
    ) {
      return;
    }

    setPasswordForm(
      createEmptyStudentPasswordForm()
    );

    setPasswordAction(
      createStudentActionState()
    );

    setIsPasswordConfirmationOpen(false);
  }, []);

  // ========================================
  // SAVE STUDENT PROFILE
  // ========================================

  const saveProfile =
    async (): Promise<boolean> => {
      if (
        !account ||
        !canSaveProfile ||
        isRequestBlocked()
      ) {
        return false;
      }

      const errors =
        validateStudentProfile(
          profileForm,
          account
        );

      if (Object.keys(errors).length > 0) {
        setProfileAction({
          status: "error",
          message:
            "Please correct the highlighted fields.",
          errors,
        });

        return false;
      }

      const payload: UpdateStudentProfilePayload =
        {};

      if (isNameChanged) {
        payload.name =
          profileForm.name.trim();
      }

      if (isEmailChanged) {
        payload.email =
          profileForm.email
            .trim()
            .toLowerCase();

        payload.adminPassword =
          profileForm.adminPassword;
      }

      mutationLockRef.current = true;

      setProfileAction({
        status: "saving",
        message: "",
        errors: {},
      });

      try {
        const response =
          await updateStudentProfile(payload);

        if (!mountedRef.current) {
          return true;
        }

        synchronizeAccount(response.data);

        setStatusAction(
          createStudentActionState()
        );

        setPasswordAction(
          createStudentActionState()
        );

        setProfileAction({
          status: "success",

          message:
            response.message ||
            "Student profile updated successfully.",

          errors: {},
        });

        return true;
      } catch (error) {
        if (!mountedRef.current) {
          return false;
        }

        const result =
          getStudentAccountError(
            error,
            "Unable to update student profile."
          );

        const mustRefresh =
          result.status === undefined ||
          result.status === 409 ||
          result.status >= 500;

        if (mustRefresh) {
          refreshRequiredRef.current = true;
          setRequiresRefresh(true);
        }

        setProfileForm((previous) => ({
          ...previous,
          adminPassword: "",
        }));

        setProfileAction({
          status: "error",

          message: result.message,

          errors: result.fieldErrors,
        });

        return false;
      } finally {
        mutationLockRef.current = false;
      }
    };

  // ========================================
  // OPEN STATUS CONFIRMATION
  // ========================================

  const openStatusConfirmation = () => {
    if (
      !account ||
      !isStatusChanged ||
      isProfileDirty ||
      isPasswordDirty ||
      isConfirmationOpen ||
      isRequestBlocked()
    ) {
      return;
    }

    const errors =
      validateStudentStatus(
        statusForm,
        account
      );

    if (Object.keys(errors).length > 0) {
      setStatusAction({
        status: "error",
        message:
          "Administrator verification is required.",
        errors,
      });

      return;
    }

    setIsStatusConfirmationOpen(true);
  };

  // ========================================
  // CLOSE STATUS CONFIRMATION
  // ========================================

  const closeStatusConfirmation = () => {
    if (mutationLockRef.current) {
      return;
    }

    setIsStatusConfirmationOpen(false);

    setStatusForm((previous) => ({
      ...previous,
      adminPassword: "",
    }));
  };

  // ========================================
  // UPDATE STUDENT ACCOUNT STATUS
  // ========================================

  const submitStatusChange =
    async (): Promise<boolean> => {
      if (
        !account ||
        !isStatusConfirmationOpen ||
        !canUpdateStatus ||
        isRequestBlocked()
      ) {
        return false;
      }

      const errors =
        validateStudentStatus(
          statusForm,
          account
        );

      if (Object.keys(errors).length > 0) {
        setIsStatusConfirmationOpen(false);

        setStatusAction({
          status: "error",
          message:
            "Invalid account status information.",
          errors,
        });

        return false;
      }

      mutationLockRef.current = true;

      setStatusAction({
        status: "saving",
        message: "",
        errors: {},
      });

      try {
        const response =
          await updateStudentStatus({
            isActive: statusForm.isActive,

            adminPassword:
              statusForm.adminPassword,
          });

        if (!mountedRef.current) {
          return true;
        }

        synchronizeAccount(
          response.data.account
        );

        setProfileAction(
          createStudentActionState()
        );

        setPasswordAction(
          createStudentActionState()
        );

        setStatusAction({
          status: "success",

          message: response.message,

          errors: {},
        });

        return true;
      } catch (error) {
        if (!mountedRef.current) {
          return false;
        }

        const result =
          getStudentAccountError(
            error,
            "Unable to update student account status."
          );

        const mustRefresh =
          result.status === undefined ||
          result.status === 409 ||
          result.status >= 500;

        if (mustRefresh) {
          refreshRequiredRef.current = true;
          setRequiresRefresh(true);
        }

        setIsStatusConfirmationOpen(false);

        setStatusForm((previous) => ({
          ...previous,
          adminPassword: "",
        }));

        setStatusAction({
          status: "error",

          message: result.message,

          errors: result.fieldErrors,
        });

        return false;
      } finally {
        mutationLockRef.current = false;
      }
    };

  // ========================================
  // OPEN PASSWORD CONFIRMATION
  // ========================================

  const openPasswordConfirmation = () => {
    if (
      !account ||
      isProfileDirty ||
      isStatusDirty ||
      isConfirmationOpen ||
      isRequestBlocked()
    ) {
      return;
    }

    const errors =
      validateStudentPassword(
        passwordForm
      );

    if (Object.keys(errors).length > 0) {
      setPasswordAction({
        status: "error",

        message:
          "Please correct the highlighted fields.",

        errors,
      });

      return;
    }

    setIsPasswordConfirmationOpen(true);
  };

  // ========================================
  // CLOSE PASSWORD CONFIRMATION
  // ========================================

  const closePasswordConfirmation = () => {
    if (mutationLockRef.current) {
      return;
    }

    setIsPasswordConfirmationOpen(false);

    setPasswordForm(
      createEmptyStudentPasswordForm()
    );
  };

  // ========================================
  // RESET STUDENT PASSWORD
  // ========================================

  const submitPasswordReset =
    async (): Promise<boolean> => {
      if (
        !account ||
        !isPasswordConfirmationOpen ||
        !canResetPassword ||
        isRequestBlocked()
      ) {
        return false;
      }

      const errors =
        validateStudentPassword(
          passwordForm
        );

      if (Object.keys(errors).length > 0) {
        setIsPasswordConfirmationOpen(false);

        setPasswordAction({
          status: "error",

          message:
            "Invalid password reset information.",

          errors,
        });

        return false;
      }

      mutationLockRef.current = true;

      setPasswordAction({
        status: "saving",
        message: "",
        errors: {},
      });

      try {
        const response =
          await resetStudentPassword(
            passwordForm
          );

        if (!mountedRef.current) {
          return true;
        }

        synchronizeAccount(
          response.data.account
        );

        setProfileAction(
          createStudentActionState()
        );

        setStatusAction(
          createStudentActionState()
        );

        setPasswordAction({
          status: "success",

          message:
            response.message ||
            "Student password reset successfully.",

          errors: {},
        });

        return true;
      } catch (error) {
        if (!mountedRef.current) {
          return false;
        }

        const result =
          getStudentAccountError(
            error,
            "Unable to reset student password."
          );

        const mustRefresh =
          result.status === undefined ||
          result.status === 409 ||
          result.status >= 500;

        if (mustRefresh) {
          refreshRequiredRef.current = true;
          setRequiresRefresh(true);
        }

        setIsPasswordConfirmationOpen(false);

        setPasswordForm(
          createEmptyStudentPasswordForm()
        );

        setPasswordAction({
          status: "error",

          message: result.message,

          errors: result.fieldErrors,
        });

        return false;
      } finally {
        mutationLockRef.current = false;
      }
    };

  // ========================================
  // REFRESH STUDENT ACCOUNT
  // ========================================

  const refresh = useCallback(
    async (discardChanges = false) => {
      if (
        mutationLockRef.current ||
        loadLockRef.current ||
        isConfirmationOpen
      ) {
        return;
      }

      if (
        hasUnsavedChanges &&
        !discardChanges
      ) {
        return;
      }

      if (discardChanges) {
        resetProfileForm();
        resetStatusForm();
        resetPasswordForm();
      }

      await loadAccount(true);
    },
    [
      hasUnsavedChanges,
      isConfirmationOpen,
      loadAccount,
      resetProfileForm,
      resetStatusForm,
      resetPasswordForm,
    ]
  );

  // ========================================
  // UNSAVED CHANGES PROTECTION
  // ========================================

  useEffect(() => {
    if (
      !hasUnsavedChanges &&
      !isMutating
    ) {
      return;
    }

    const handleBeforeUnload = (
      event: BeforeUnloadEvent
    ) => {
      event.preventDefault();

      event.returnValue = "";
    };

    window.addEventListener(
      "beforeunload",
      handleBeforeUnload
    );

    return () => {
      window.removeEventListener(
        "beforeunload",
        handleBeforeUnload
      );
    };
  }, [
    hasUnsavedChanges,
    isMutating,
  ]);

  // ========================================
  // RETURN HOOK
  // ========================================

  return {
    // Account
    account,
    loading,
    refreshing,
    error,
    refresh,
    requiresRefresh,

    // Global states
    isBusy,
    isMutating,
    hasUnsavedChanges,
    isConfirmationOpen,

    // Profile management
    profileForm,
    profileAction,
    isNameChanged,
    isEmailChanged,
    isProfileDirty,
    isSavingProfile,
    canSaveProfile,
    updateProfileField,
    resetProfileForm,
    saveProfile,

    // Account status management
    statusForm,
    statusAction,
    isStatusChanged,
    isStatusDirty,
    isUpdatingStatus,
    canUpdateStatus,
    updateStatusField,
    resetStatusForm,

    // Status confirmation
    isStatusConfirmationOpen,
    openStatusConfirmation,
    closeStatusConfirmation,
    submitStatusChange,

    // Password management
    passwordForm,
    passwordAction,
    passwordRequirements,
    passwordScore,
    passwordsMatch,
    isPasswordDirty,
    isResettingPassword,
    canResetPassword,
    updatePasswordField,
    resetPasswordForm,

    // Password confirmation
    isPasswordConfirmationOpen,
    openPasswordConfirmation,
    closePasswordConfirmation,
    submitPasswordReset,
  };
}
