import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import {
  LockKeyhole,
  KeyRound,
  Eye,
  EyeOff,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Loader2,
  X,
  LogIn,
} from "lucide-react";

import PasswordRequirements from "./PasswordRequirements";

import type {
  ChangeAdminPasswordPayload,
  AccountFieldErrors,
  AccountSaveStatus,
  PasswordRequirement,
} from "../../types/adminAccount";

// ========================================
// COMPONENT PROPS
// ========================================

interface PasswordChangeFormProps {
  form: ChangeAdminPasswordPayload;

  status: AccountSaveStatus;

  errors: AccountFieldErrors;

  message: string;

  requirements: PasswordRequirement[];

  score: number;

  passwordsMatch: boolean;

  isDirty: boolean;

  isSaving: boolean;

  canChangePassword: boolean;

  requiresRelogin: boolean;

  disabled?: boolean;

  onChange: (
    field: keyof ChangeAdminPasswordPayload,
    value: string
  ) => void;

  onReset: () => void;

  onSubmit: () => Promise<boolean>;

  onRelogin: () => void;
}

// ========================================
// PASSWORD INPUT PROPS
// ========================================

interface PasswordInputProps {
  id: string;

  name: string;

  label: string;

  value: string;

  placeholder: string;

  error?: string;

  disabled?: boolean;

  autoComplete:
  | "current-password"
  | "new-password";

  onChange: (value: string) => void;
}

// ========================================
// REUSABLE PASSWORD INPUT
// ========================================

function PasswordInput({
  id,
  name,
  label,
  value,
  placeholder,
  error,
  disabled = false,
  autoComplete,
  onChange,
}: PasswordInputProps) {
  const [visible, setVisible] =
    useState(false);

  const showPassword =
    visible && value.length > 0;

  useEffect(() => {
    if (disabled || !value) {
      setVisible(false);
    }
  }, [disabled, value]);

  return (
    <div>

      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-cream"
      >
        {label}
      </label>

      <div className="relative">

        <LockKeyhole
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
        />

        <input
          id={id}
          name={name}
          type={
            showPassword
              ? "text"
              : "password"
          }
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          disabled={disabled}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={
            error
              ? `${id}-error`
              : undefined
          }
          className={`w-full rounded-xl border bg-black/10 py-3 pl-11 pr-12 text-sm text-cream outline-none transition-all placeholder:text-muted/50 focus:border-khaki/50 focus:ring-2 focus:ring-khaki/10 disabled:cursor-not-allowed disabled:opacity-50 ${error
              ? "border-red-500/50"
              : "border-white/10"
            }`}
        />

        <button
          type="button"
          disabled={disabled || !value}
          onClick={() =>
            setVisible(
              (previous) => !previous
            )
          }
          aria-label={
            showPassword
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          aria-pressed={showPassword}
          className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-white/5 hover:text-khaki disabled:opacity-40"
        >

          {showPassword ? (
            <EyeOff size={17} />
          ) : (
            <Eye size={17} />
          )}

        </button>

      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 flex items-start gap-1.5 text-xs text-red-400"
        >

          <AlertCircle
            size={13}
            className="mt-0.5 shrink-0"
          />

          {error}

        </p>
      )}

    </div>
  );
}

// ========================================
// PASSWORD CHANGE FORM
// ========================================

export default function PasswordChangeForm({
  form,
  status,
  errors,
  message,
  requirements,
  score,
  passwordsMatch,
  isDirty,
  isSaving,
  canChangePassword,
  requiresRelogin,
  disabled = false,
  onChange,
  onReset,
  onSubmit,
  onRelogin,
}: PasswordChangeFormProps) {
  const formId = useId();

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const [confirmOpen, setConfirmOpen] =
    useState(false);

  const [confirming, setConfirming] =
    useState(false);

  const submitLockRef = useRef(false);

  const isDisabled =
    disabled ||
    isSaving ||
    confirming ||
    requiresRelogin;

  // ----------------------------------------
  // CONFIRMATION DIALOG
  // ----------------------------------------

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (confirmOpen && !dialog.open) {
      dialog.showModal();
    } else if (
      !confirmOpen &&
      dialog.open
    ) {
      dialog.close();
    }
  }, [confirmOpen]);

  // ----------------------------------------
  // FORM SUBMISSION
  // ----------------------------------------

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      !canChangePassword ||
      isDisabled
    ) {
      return;
    }

    setConfirmOpen(true);
  };

  // ----------------------------------------
  // CLOSE CONFIRMATION
  // ----------------------------------------

  const closeConfirmation = () => {
    if (
      isSaving ||
      confirming ||
      submitLockRef.current
    ) {
      return;
    }

    setConfirmOpen(false);
  };

  // ----------------------------------------
  // CONFIRM PASSWORD CHANGE
  // ----------------------------------------

  const handleConfirm = async () => {
    if (
      !canChangePassword ||
      isDisabled ||
      submitLockRef.current
    ) {
      return;
    }

    submitLockRef.current = true;

    setConfirming(true);

    try {
      await onSubmit();
    } finally {
      submitLockRef.current = false;

      setConfirming(false);

      setConfirmOpen(false);
    }
  };

  // ----------------------------------------
  // PASSWORD CHANGED SUCCESS STATE
  // ----------------------------------------

  if (requiresRelogin) {
    return (
      <section className="admin-panel p-6 sm:p-10">

        <div className="mx-auto flex max-w-md flex-col items-center text-center">

          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10">

            <CheckCircle2
              size={40}
              className="text-emerald-400"
            />

          </div>

          <h2 className="mt-5 font-heading text-3xl font-semibold text-cream">
            Password Changed
          </h2>

          <p
            role="status"
            className="mt-3 text-sm leading-relaxed text-muted"
          >
            {message ||
              "Your password has been updated successfully."}
          </p>

          <div className="mt-5 w-full rounded-xl border border-khaki/10 bg-khaki/5 p-4">

            <div className="flex items-center justify-center gap-2 text-khaki">

              <ShieldAlert size={17} />

              <span className="text-sm font-medium">
                Re-authentication Required
              </span>

            </div>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              Your previous authentication
              tokens are no longer valid.
              Sign in again using your new
              password.
            </p>

          </div>

          <button
            type="button"
            onClick={onRelogin}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-khaki px-5 py-3 text-sm font-semibold text-olive transition-colors hover:bg-khaki/90"
          >

            <LogIn size={17} />

            Return to Login

          </button>

        </div>

      </section>
    );
  }

  return (
    <>

      <section className="admin-panel overflow-hidden">

        {/* ========================================
            SECTION HEADER
        ======================================== */}

        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/5 p-5 sm:p-6">

          <div className="flex items-start gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-khaki/10 bg-khaki/5">

              <LockKeyhole
                size={22}
                className="text-khaki"
              />

            </div>

            <div>

              <h2 className="font-heading text-2xl font-semibold text-cream">
                Password Management
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-muted">
                Update your administrator
                password and protect your
                account.
              </p>

            </div>

          </div>

          {isDirty && (
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/15 bg-amber-500/5 px-3 py-1.5">

              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />

              <span className="text-[10px] font-medium text-amber-400">
                Unsaved changes
              </span>

            </div>
          )}

        </div>

        {/* ========================================
            PASSWORD FORM
        ======================================== */}

        <form
          onSubmit={handleSubmit}
          noValidate
        >

          <div className="space-y-6 p-5 sm:p-6">

            {/* Current password */}

            <PasswordInput
              id={`${formId}-current`}
              name="currentPassword"
              label="Current Password"
              value={form.currentPassword}
              placeholder="Enter current password"
              error={errors.currentPassword}
              autoComplete="current-password"
              disabled={isDisabled}
              onChange={(value) =>
                onChange(
                  "currentPassword",
                  value
                )
              }
            />

            <div className="border-t border-white/5" />

            {/* New password */}

            <PasswordInput
              id={`${formId}-new`}
              name="newPassword"
              label="New Password"
              value={form.newPassword}
              placeholder="Enter new password"
              error={errors.newPassword}
              autoComplete="new-password"
              disabled={isDisabled}
              onChange={(value) =>
                onChange(
                  "newPassword",
                  value
                )
              }
            />

            {/* Live password requirements */}

            <PasswordRequirements
              requirements={requirements}
              score={score}
            />

            {/* Confirm password */}

            <PasswordInput
              id={`${formId}-confirm`}
              name="confirmPassword"
              label="Confirm New Password"
              value={form.confirmPassword}
              placeholder="Re-enter new password"
              error={errors.confirmPassword}
              autoComplete="new-password"
              disabled={isDisabled}
              onChange={(value) =>
                onChange(
                  "confirmPassword",
                  value
                )
              }
            />

            {/* Password match indicator */}

            {form.confirmPassword &&
              !errors.confirmPassword && (
                <div
                  aria-live="polite"
                  className={`flex items-center gap-2 text-xs ${passwordsMatch
                      ? "text-emerald-400"
                      : "text-red-400"
                    }`}
                >

                  {passwordsMatch ? (
                    <CheckCircle2
                      size={14}
                      className="shrink-0"
                    />
                  ) : (
                    <AlertCircle
                      size={14}
                      className="shrink-0"
                    />
                  )}

                  {passwordsMatch
                    ? "Passwords match"
                    : "Passwords do not match"}

                </div>
              )}

            {/* ========================================
                SESSION SECURITY WARNING
            ======================================== */}

            <div className="flex items-start gap-3 rounded-xl border border-amber-500/15 bg-amber-500/5 p-4">

              <ShieldAlert
                size={20}
                className="mt-0.5 shrink-0 text-amber-400"
              />

              <div>

                <h3 className="text-sm font-semibold text-amber-400">
                  Session Security Notice
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Changing your password will
                  invalidate previously issued
                  authentication tokens across
                  your devices. You will need
                  to sign in again using your
                  new password.
                </p>

              </div>

            </div>

            {/* ========================================
                ERROR MESSAGE
            ======================================== */}

            {status === "error" && message && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-500/15 bg-red-500/5 p-4"
              >

                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0 text-red-400"
                />

                <div>

                  <p className="text-sm font-medium text-red-400">
                    Unable to Change Password
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {message}
                  </p>

                </div>

              </div>
            )}

          </div>

          {/* ========================================
    FORM ACTIONS
======================================== */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 bg-black/5 px-5 py-4">

            <p className="text-xs leading-relaxed text-muted">
              {isSaving
                ? "Updating password..."
                : "Keep your credentials secure."}
            </p>

            <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2">

              {/* Reset button */}

              <button
                type="button"
                onClick={onReset}
                disabled={isDisabled || !isDirty}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/10 px-3.5 text-xs font-medium text-muted transition-colors hover:border-khaki/20 hover:text-cream disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw
                  size={14}
                  className="shrink-0"
                />

                Reset
              </button>

              {/* Change password button */}

              <button
                type="submit"
                disabled={
                  !canChangePassword ||
                  isDisabled
                }
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-khaki px-4 text-xs font-semibold text-olive transition-colors hover:bg-khaki/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSaving ? (
                  <Loader2
                    size={15}
                    className="shrink-0 animate-spin"
                  />
                ) : (
                  <KeyRound
                    size={15}
                    className="shrink-0"
                  />
                )}

                {isSaving
                  ? "Updating..."
                  : "Change Password"}
              </button>

            </div>

          </div>

        </form>

      </section>

      {/* ========================================
          CONFIRMATION DIALOG
      ======================================== */}

      <dialog
        ref={dialogRef}
        aria-labelledby={`${formId}-dialog-title`}
        aria-describedby={`${formId}-dialog-description`}
        onCancel={(event) => {
          event.preventDefault();

          closeConfirmation();
        }}
        onClose={() =>
          setConfirmOpen(false)
        }
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-khaki/15 bg-panel p-0 text-cream shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >

        {/* Dialog header */}

        <div className="flex items-start justify-between gap-4 border-b border-white/5 p-5">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/15 bg-amber-500/10">

            <ShieldAlert
              size={25}
              className="text-amber-400"
            />

          </div>

          <button
            type="button"
            onClick={closeConfirmation}
            disabled={
              isSaving || confirming
            }
            aria-label="Close confirmation"
            className="rounded-lg p-2 text-muted transition-colors hover:bg-white/5 hover:text-cream disabled:opacity-40"
          >

            <X size={19} />

          </button>

        </div>

        {/* Dialog content */}

        <div className="p-5 sm:p-6">

          <h3
            id={`${formId}-dialog-title`}
            className="font-heading text-3xl font-semibold text-cream"
          >
            Confirm Password Change
          </h3>

          <p
            id={`${formId}-dialog-description`}
            className="mt-3 text-sm leading-relaxed text-muted"
          >
            Are you sure you want to change
            your administrator password?
          </p>

          <div className="mt-5 space-y-3 rounded-xl border border-white/5 bg-black/10 p-4">

            {[
              "Your account password will be updated.",
              "Existing authentication tokens will become invalid.",
              "You must sign in again with your new password.",
            ].map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5"
              >

                <CheckCircle2
                  size={15}
                  className="mt-0.5 shrink-0 text-khaki"
                />

                <p className="text-xs leading-relaxed text-muted">
                  {item}
                </p>

              </div>
            ))}

          </div>

        </div>

        {/* Dialog actions */}

        <div className="flex flex-col-reverse gap-2 border-t border-white/5 p-5 sm:flex-row sm:justify-end">

          <button
            type="button"
            onClick={closeConfirmation}
            disabled={
              isSaving || confirming
            }
            className="rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:text-cream disabled:opacity-40"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() =>
              void handleConfirm()
            }
            disabled={
              isDisabled ||
              !canChangePassword
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-khaki px-5 py-2.5 text-sm font-semibold text-olive transition-colors hover:bg-khaki/90 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {isSaving || confirming ? (
              <Loader2
                size={16}
                className="animate-spin"
              />
            ) : (
              <KeyRound size={16} />
            )}

            {isSaving || confirming
              ? "Updating..."
              : "Confirm Change"}

          </button>

        </div>

      </dialog>

    </>
  );
}