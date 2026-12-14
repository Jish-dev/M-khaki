
import {
  useCallback,
  useEffect,
} from "react";

import {
  GraduationCap,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
  Database,
  LockKeyhole,
  Info,
  UserRound,
} from "lucide-react";

import { useBlocker } from "react-router-dom";

import { motion } from "motion/react";

import {
  useStudentAccount,
} from "../../hooks/useStudentAccount";

import usePlatformSettings from "../../hooks/usePlatformSettings";

import {
  formatPlatformDateTime,
} from "../../utils/platformDate";

import StudentProfileCard from "../../components/settings/StudentProfileCard";

import StudentProfileForm from "../../components/settings/StudentProfileForm";

import StudentAccountStatus from "../../components/settings/StudentAccountStatus";

import StudentPasswordResetForm from "../../components/settings/StudentPasswordResetForm";

import StudentConfirmationDialog from "../../components/settings/StudentConfirmationDialog";

// ========================================
// SECURITY INFORMATION
// ========================================

const securityInformation = [
  {
    icon: ShieldCheck,
    title: "Administrator verification",
    description:
      "Sensitive account operations require the current administrator password.",
  },
  {
    icon: LockKeyhole,
    title: "Session protection",
    description:
      "Email changes, account status changes and password resets revoke existing student JWT sessions.",
  },
  {
    icon: Database,
    title: "Learning data protection",
    description:
      "Account management does not delete mission progress, completed lessons or bookmarks.",
  },
  {
    icon: UserRound,
    title: "Single student account",
    description:
      "The platform currently supports one managed student account without public registration.",
  },
];

// ========================================
// MAIN PAGE
// ========================================

export default function StudentAccountSettings() {
  const student = useStudentAccount();

  const { regional } =
    usePlatformSettings();

  const formatDate = useCallback(
    (value: string | null) =>
      formatPlatformDateTime(value, {
        dateFormat: regional.dateFormat,
        timezone: regional.timezone,
      }),
    [
      regional.dateFormat,
      regional.timezone,
    ]
  );

  // ========================================
  // NAVIGATION PROTECTION
  // ========================================

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => {
      // Never block authentication redirects.

      if (nextLocation.pathname === "/login") {
        return false;
      }

      const locationChanged =
        currentLocation.pathname !==
          nextLocation.pathname ||
        currentLocation.search !==
          nextLocation.search;

      return (
        locationChanged &&
        (
          student.hasUnsavedChanges ||
          student.isMutating ||
          student.isConfirmationOpen
        )
      );
    }
  );

  useEffect(() => {
    if (blocker.state !== "blocked") {
      return;
    }

    if (student.isMutating) {
      blocker.reset();
      return;
    }

    const shouldLeave = window.confirm(
      "You have unsaved student account changes. Leave this page and discard them?"
    );

    if (shouldLeave) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [
    blocker,
    student.isMutating,
  ]);

  // ========================================
  // REFRESH ACCOUNT
  // ========================================

  const handleRefresh = () => {
    if (
      student.isBusy ||
      student.isConfirmationOpen
    ) {
      return;
    }

    if (student.hasUnsavedChanges) {
      const confirmed = window.confirm(
        "Refreshing will discard your unsaved changes. Continue?"
      );

      if (!confirmed) return;
    }

    void student.refresh(
      student.hasUnsavedChanges
    );
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (student.loading) {
    return (
      <div className="admin-panel flex min-h-80 flex-col items-center justify-center gap-4 p-8">
        <LoaderCircle
          size={32}
          className="animate-spin text-khaki"
        />

        <div className="text-center">
          <h3 className="font-heading text-xl font-semibold text-cream">
            Loading Student Account
          </h3>

          <p className="mt-1 text-sm text-muted">
            Retrieving account information...
          </p>
        </div>
      </div>
    );
  }

  // ========================================
  // INITIAL LOAD ERROR
  // ========================================

  if (!student.account) {
    return (
      <div className="admin-panel flex min-h-80 flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10">
          <AlertCircle
            size={28}
            className="text-red-400"
          />
        </div>

        <h3 className="font-heading text-2xl font-semibold text-cream">
          Student Account Unavailable
        </h3>

        <p
          role="alert"
          className="max-w-md text-sm leading-relaxed text-muted"
        >
          {student.error ||
            "Unable to retrieve student account information."}
        </p>

        <button
          type="button"
          disabled={student.refreshing}
          onClick={handleRefresh}
          className="admin-primary-button inline-flex items-center gap-2 px-4 py-2.5 text-sm disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              student.refreshing
                ? "animate-spin"
                : ""
            }
          />

          {student.refreshing
            ? "Retrying..."
            : "Try Again"}
        </button>
      </div>
    );
  }

  // ========================================
  // DERIVED UI STATES
  // ========================================

  const account = student.account;

  const globallyDisabled =
    student.isBusy ||
    student.requiresRefresh ||
    student.isConfirmationOpen;

  const profileDisabled =
    globallyDisabled ||
    student.isStatusDirty ||
    student.isPasswordDirty;

  const statusDisabled =
    globallyDisabled ||
    student.isProfileDirty ||
    student.isPasswordDirty;

  const passwordDisabled =
    globallyDisabled ||
    student.isProfileDirty ||
    student.isStatusDirty;

  // ========================================
  // PAGE CONTENT
  // ========================================

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-khaki/15 bg-khaki/10 text-khaki">
            <GraduationCap size={24} />
          </div>

          <div>
            <h2 className="font-heading text-3xl font-semibold uppercase text-cream">
              Student Account
            </h2>

            <p className="mt-1 text-sm text-muted">
              Manage student profile and account security.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={
            student.isBusy ||
            student.isConfirmationOpen
          }
          onClick={handleRefresh}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-military px-4 text-xs font-medium text-muted transition hover:bg-military hover:text-cream disabled:opacity-40"
        >
          <RefreshCw
            size={15}
            className={
              student.refreshing
                ? "animate-spin"
                : ""
            }
          />

          {student.refreshing
            ? "Refreshing..."
            : "Refresh"}
        </button>
      </div>

      {/* REFRESH REQUIRED NOTICE */}

      {student.requiresRefresh && (
        <div
          role="alert"
          className="flex flex-wrap items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4"
        >
          <AlertCircle
            size={20}
            className="mt-0.5 shrink-0 text-amber-400"
          />

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-amber-400">
              Account refresh required
            </p>

            <p className="mt-1 text-xs leading-relaxed text-muted">
              The previous request could not be confirmed.
              Refresh the account before making further
              changes. If a password reset timed out,
              verify the password separately before retrying.
            </p>
          </div>

          <button
            type="button"
            disabled={student.isBusy}
            onClick={handleRefresh}
            className="rounded-lg border border-amber-500/20 px-3 py-2 text-xs font-medium text-amber-400 hover:bg-amber-500/10 disabled:opacity-40"
          >
            Refresh Account
          </button>
        </div>
      )}

      {/* REFRESH ERROR */}

      {student.error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          {student.error}
        </div>
      )}

      {/* UNSAVED CHANGES NOTICE */}

      {student.hasUnsavedChanges &&
        !student.requiresRefresh && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-lg border border-khaki/15 bg-khaki/5 p-3 text-xs leading-relaxed text-khaki"
          >
            <Info
              size={16}
              className="shrink-0"
            />

            Save or reset the current form before
            editing another account section.
          </div>
        )}

      {/* STUDENT PROFILE */}

      <StudentProfileCard
        account={account}
        formatDate={formatDate}
      />

      {/* ACCOUNT MANAGEMENT GRID */}

      <div className="grid items-start gap-6 2xl:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
        {/* LEFT COLUMN */}

        <div className="min-w-0 space-y-6">
          <StudentProfileForm
            form={student.profileForm}
            action={student.profileAction}
            isDirty={student.isProfileDirty}
            isEmailChanged={student.isEmailChanged}
            canSave={student.canSaveProfile}
            disabled={profileDisabled}
            onChange={student.updateProfileField}
            onReset={student.resetProfileForm}
            onSave={student.saveProfile}
          />

          <StudentPasswordResetForm
            form={student.passwordForm}
            action={student.passwordAction}
            requirements={student.passwordRequirements}
            score={student.passwordScore}
            passwordsMatch={student.passwordsMatch}
            isDirty={student.isPasswordDirty}
            canReset={student.canResetPassword}
            disabled={passwordDisabled}
            onChange={student.updatePasswordField}
            onReset={student.resetPasswordForm}
            onConfirm={student.openPasswordConfirmation}
          />
        </div>

        {/* RIGHT COLUMN */}

        <div className="min-w-0 space-y-6">
          <StudentAccountStatus
            account={account}
            form={student.statusForm}
            action={student.statusAction}
            isDirty={student.isStatusDirty}
            canUpdate={student.canUpdateStatus}
            disabled={statusDisabled}
            onChange={student.updateStatusField}
            onReset={student.resetStatusForm}
            onConfirm={student.openStatusConfirmation}
          />

          {/* SECURITY INFORMATION */}

          <section className="admin-panel p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-khaki/10 p-3 text-khaki">
                <LockKeyhole size={20} />
              </div>

              <div>
                <h3 className="font-heading text-2xl font-semibold text-cream">
                  Account Security
                </h3>

                <p className="mt-1 text-xs text-muted">
                  Protection and access policies
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {securityInformation.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-khaki/5 text-khaki">
                    <item.icon size={17} />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-cream">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-lg border border-khaki/10 bg-khaki/5 p-3">
              <p className="text-xs leading-relaxed text-muted">
                Full student API access protection will
                be enabled with Student Authentication.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* STATUS CONFIRMATION */}

      <StudentConfirmationDialog
        open={student.isStatusConfirmationOpen}
        type={
          student.statusForm.isActive
            ? "activate"
            : "deactivate"
        }
        studentName={account.name}
        loading={student.isUpdatingStatus}
        onClose={student.closeStatusConfirmation}
        onConfirm={student.submitStatusChange}
      />

      {/* PASSWORD CONFIRMATION */}

      <StudentConfirmationDialog
        open={student.isPasswordConfirmationOpen}
        type="password"
        studentName={account.name}
        loading={student.isResettingPassword}
        onClose={student.closePasswordConfirmation}
        onConfirm={student.submitPasswordReset}
      />
    </motion.div>
  );
}
