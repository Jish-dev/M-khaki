import {
  useCallback,
  useEffect,
} from "react";

import {
  useBlocker,
  useNavigate,
} from "react-router-dom";

import {
  UserRound,
  RefreshCw,
  Loader2,
  AlertCircle,
  ShieldAlert,
} from "lucide-react";

import { useAdminAccount } from "../../hooks/useAdminAccount";

import AdminProfileCard from "../../components/settings/AdminProfileCard";

import ProfileInformationForm from "../../components/settings/ProfileInformationForm";

import PasswordChangeForm from "../../components/settings/PasswordChangeForm";

import AccountSecurityInfo from "../../components/settings/AccountSecurityInfo";

import { useAuth } from "../../hooks/useAuth";
import usePlatformSettings from "../../hooks/usePlatformSettings";
import { formatPlatformDateTime } from "../../utils/platformDate";
// ========================================
// ACCOUNT SETTINGS PAGE
// ========================================

export default function AccountSettings() {
  const navigate = useNavigate();
  const { logout, isAuthenticated } = useAuth();
  const { regional } = usePlatformSettings();

  const {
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
  } = useAdminAccount();

  // ========================================
  // DERIVED STATE
  // ========================================

  const hasUnsavedChanges =
    isProfileDirty || isPasswordDirty || Boolean(profileForm.currentPassword);

  const isMutating =
    isSavingProfile || isChangingPassword;

  const shouldBlockNavigation =
    isAuthenticated &&
    !requiresRelogin &&
    (hasUnsavedChanges || isMutating);

  // ========================================
  // DATE FORMATTING
  // ========================================

  const formatDate = useCallback(
    (value: string | null): string =>
      formatPlatformDateTime(value, {
        dateFormat: regional.dateFormat,
        timezone: regional.timezone,
      }),
    [regional.dateFormat, regional.timezone]
  );

  // ========================================
  // BROWSER NAVIGATION PROTECTION
  // ========================================

  useEffect(() => {
    if (!shouldBlockNavigation) {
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
  }, [shouldBlockNavigation]);

  // ========================================
  // INTERNAL ROUTER NAVIGATION PROTECTION
  // ========================================

  const blocker = useBlocker(
    useCallback(
      ({ currentLocation, nextLocation }) =>
        shouldBlockNavigation &&
        nextLocation.pathname !== "/login" &&
        (
          currentLocation.pathname !==
            nextLocation.pathname ||
          currentLocation.search !==
            nextLocation.search
        ),
      [shouldBlockNavigation]
    )
  );

  useEffect(() => {
    if (
      blocker.state !== "blocked"
    ) {
      return;
    }

    if (isMutating) {
      blocker.reset();

      return;
    }

    const confirmed = window.confirm(
      "You have unsaved account changes. Are you sure you want to leave this page?"
    );

    if (confirmed) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [blocker, isMutating]);

  // ========================================
  // RELOGIN HANDLER
  // ========================================

  const handleRelogin = useCallback(() => {
    logout();
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  const handlePasswordChange = useCallback(
    async (): Promise<boolean> => {
      const success = await submitPasswordChange();

      if (success) {
        logout();
      }

      return success;
    },
    [submitPasswordChange, logout]
  );

  // ========================================
  // REFRESH HANDLER
  // ========================================

  const handleRefresh = () => {
    if (
      isBusy ||
      hasUnsavedChanges
    ) {
      return;
    }

    void refresh();
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <div className="space-y-6">

        <div>

          <p className="text-xs font-semibold uppercase tracking-widest text-khaki">
            Account Settings
          </p>

          <h1 className="mt-1 font-heading text-4xl font-semibold text-cream">
            Admin Account
          </h1>

        </div>

        <div
          role="status"
          className="admin-panel flex min-h-80 flex-col items-center justify-center gap-4 p-8"
        >

          <Loader2
            size={30}
            className="animate-spin text-khaki"
          />

          <p className="text-sm text-muted">
            Loading account information...
          </p>

        </div>

      </div>
    );
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (!account) {
    return (
      <div className="space-y-6">

        <div>

          <p className="text-xs font-semibold uppercase tracking-widest text-khaki">
            Account Settings
          </p>

          <h1 className="mt-1 font-heading text-4xl font-semibold text-cream">
            Admin Account
          </h1>

        </div>

        <div className="admin-panel flex min-h-80 flex-col items-center justify-center p-8 text-center">

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/15 bg-red-500/10">

            <AlertCircle
              size={30}
              className="text-red-400"
            />

          </div>

          <h2 className="mt-5 font-heading text-2xl font-semibold text-cream">
            Unable to Load Account
          </h2>

          <p
            role="alert"
            className="mt-2 max-w-md text-sm leading-relaxed text-muted"
          >
            {error ||
              "Account information is currently unavailable."}
          </p>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-khaki px-5 py-2.5 text-sm font-semibold text-olive disabled:opacity-50"
          >

            <RefreshCw
              size={16}
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            />

            {refreshing
              ? "Retrying..."
              : "Try Again"}

          </button>

        </div>

      </div>
    );
  }

  // ========================================
  // MAIN PAGE
  // ========================================

  return (
    <div className="space-y-6 pb-8">

      {/* ========================================
          PAGE HEADER
      ======================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-start gap-3">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-khaki/15 bg-khaki/5">

            <UserRound
              size={24}
              className="text-khaki"
            />

          </div>

          <div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-khaki">
              Account Settings
            </p>

            <h1 className="mt-1 font-heading text-3xl font-semibold text-cream sm:text-4xl">
              Admin Account
            </h1>

            <p className="mt-1 text-sm text-muted">
              Manage your administrator profile,
              password and account security.
            </p>

          </div>

        </div>

        {!requiresRelogin && (
          <button
            type="button"
            onClick={handleRefresh}
            disabled={
              isBusy ||
              hasUnsavedChanges
            }
            title={
              hasUnsavedChanges
                ? "Save or reset your changes before refreshing."
                : "Refresh account information"
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:border-khaki/20 hover:text-khaki disabled:cursor-not-allowed disabled:opacity-40"
          >

            <RefreshCw
              size={16}
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            />

            {refreshing
              ? "Refreshing..."
              : "Refresh"}

          </button>
        )}

      </div>

      {/* ========================================
          REFRESH ERROR
      ======================================== */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/15 bg-red-500/5 p-4"
        >

          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <p className="text-sm text-red-400">
            {error}
          </p>

        </div>
      )}

      {/* ========================================
          UNSAVED CHANGES NOTICE
      ======================================== */}

      {hasUnsavedChanges &&
        !requiresRelogin && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/15 bg-amber-500/5 p-4">

            <ShieldAlert
              size={18}
              className="mt-0.5 shrink-0 text-amber-400"
            />

            <div>

              <p className="text-sm font-medium text-amber-400">
                Unsaved Account Changes
              </p>

              <p className="mt-1 text-xs leading-relaxed text-muted">
                Save or reset your changes
                before leaving this page.
              </p>

            </div>

          </div>
        )}

      {/* ========================================
          ADMIN PROFILE CARD
      ======================================== */}

      <AdminProfileCard
        account={account}
        formatDate={formatDate}
      />

      {/* ========================================
          ACCOUNT SETTINGS GRID
      ======================================== */}

      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">

        {/* Main forms */}

        <div className="min-w-0 space-y-6">

          {!requiresRelogin && (
            <ProfileInformationForm
              form={profileForm}
              status={profileStatus}
              errors={profileErrors}
              message={profileMessage}
              isDirty={isProfileDirty}
              isEmailChanged={isEmailChanged}
              isSaving={isSavingProfile}
              canSave={canSaveProfile}
              disabled={isBusy}
              onChange={updateProfileField}
              onReset={resetProfileForm}
              onSave={saveProfile}
            />
          )}

          <PasswordChangeForm
            form={passwordForm}
            status={passwordStatus}
            errors={passwordErrors}
            message={passwordMessage}
            requirements={passwordRequirements}
            score={passwordScore}
            passwordsMatch={passwordsMatch}
            isDirty={isPasswordDirty}
            isSaving={isChangingPassword}
            canChangePassword={canChangePassword}
            requiresRelogin={requiresRelogin}
            disabled={isBusy}
            onChange={updatePasswordField}
            onReset={resetPasswordForm}
            onSubmit={handlePasswordChange}
            onRelogin={handleRelogin}
          />

        </div>

        {/* Security information sidebar */}

        <aside className="min-w-0 space-y-6">

          <AccountSecurityInfo
            account={account}
            formatDate={formatDate}
          />

        </aside>

      </div>

    </div>
  );
}