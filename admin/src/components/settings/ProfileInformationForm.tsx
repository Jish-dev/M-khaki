import {
  useId,
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
} from "lucide-react";

import type {
  AdminProfileForm,
  AccountFieldErrors,
  AccountSaveStatus,
} from "../../types/adminAccount";

// ========================================
// PROPS
// ========================================

interface ProfileInformationFormProps {
  form: AdminProfileForm;

  status: AccountSaveStatus;

  errors: AccountFieldErrors;

  message: string;

  isDirty: boolean;

  isEmailChanged: boolean;

  isSaving: boolean;

  canSave: boolean;

  disabled?: boolean;

  onChange: (
    field: keyof AdminProfileForm,
    value: string
  ) => void;

  onReset: () => void;

  onSave: () => Promise<boolean>;
}

// ========================================
// INPUT STYLES
// ========================================

const inputClassName =
  "w-full rounded-xl border bg-black/10 py-3 pl-11 pr-4 text-sm text-cream outline-none transition-all placeholder:text-muted/50 focus:border-khaki/50 focus:ring-2 focus:ring-khaki/10 disabled:cursor-not-allowed disabled:opacity-50";

function getInputClassName(
  hasError: boolean
) {
  return `${inputClassName} ${
    hasError
      ? "border-red-500/50"
      : "border-white/10"
  }`;
}

// ========================================
// PROFILE INFORMATION FORM
// ========================================

export default function ProfileInformationForm({
  form,
  status,
  errors,
  message,
  isDirty,
  isEmailChanged,
  isSaving,
  canSave,
  disabled = false,
  onChange,
  onReset,
  onSave,
}: ProfileInformationFormProps) {
  const [showPassword, setShowPassword] =
    useState(false);

  const formId = useId();

  const nameId = `${formId}-name`;

  const emailId = `${formId}-email`;

  const passwordId = `${formId}-password`;

  const isDisabled =
    disabled || isSaving;

  // ----------------------------------------
  // FORM SUBMISSION
  // ----------------------------------------

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!canSave || isDisabled) {
      return;
    }

    const success = await onSave();

    if (success) {
      setShowPassword(false);
    }
  };

  // ----------------------------------------
  // RESET FORM
  // ----------------------------------------

  const handleReset = () => {
    if (isDisabled) {
      return;
    }

    setShowPassword(false);

    onReset();
  };

  return (
    <section className="admin-panel overflow-hidden">

      {/* ========================================
          SECTION HEADER
      ======================================== */}

      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/5 p-5 sm:p-6">

        <div className="flex items-start gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-khaki/10 bg-khaki/5">

            <UserRound
              size={22}
              className="text-khaki"
            />

          </div>

          <div>

            <h2 className="font-heading text-2xl font-semibold text-cream">
              Personal Information
            </h2>

            <p className="mt-1 text-xs leading-relaxed text-muted">
              Manage your administrator name
              and email address.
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
          PROFILE FORM
      ======================================== */}

      <form
        onSubmit={handleSubmit}
        noValidate
      >

        <div className="space-y-6 p-5 sm:p-6">

          {/* Full name */}

          <div>

            <label
              htmlFor={nameId}
              className="mb-2 block text-sm font-medium text-cream"
            >
              Full Name
            </label>

            <div className="relative">

              <UserRound
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                id={nameId}
                name="name"
                type="text"
                value={form.name}
                onChange={(event) =>
                  onChange(
                    "name",
                    event.target.value
                  )
                }
                placeholder="Enter your full name"
                autoComplete="name"
                maxLength={100}
                disabled={isDisabled}
                required
                aria-invalid={Boolean(
                  errors.name
                )}
                aria-describedby={
                  errors.name
                    ? `${nameId}-error`
                    : `${nameId}-hint`
                }
                className={getInputClassName(
                  Boolean(errors.name)
                )}
              />

            </div>

            {errors.name ? (
              <p
                id={`${nameId}-error`}
                role="alert"
                className="mt-2 flex items-center gap-1.5 text-xs text-red-400"
              >

                <AlertCircle
                  size={13}
                  className="shrink-0"
                />

                {errors.name}

              </p>
            ) : (
              <p
                id={`${nameId}-hint`}
                className="mt-2 text-xs text-muted"
              >
                This name will appear throughout
                the Admin Control Room.
              </p>
            )}

          </div>

          {/* Email address */}

          <div>

            <label
              htmlFor={emailId}
              className="mb-2 block text-sm font-medium text-cream"
            >
              Email Address
            </label>

            <div className="relative">

              <Mail
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                id={emailId}
                name="email"
                type="email"
                value={form.email}
                onChange={(event) => {
                  onChange(
                    "email",
                    event.target.value
                  );

                  setShowPassword(false);
                }}
                placeholder="Enter your email address"
                autoComplete="username"
                maxLength={254}
                disabled={isDisabled}
                required
                aria-invalid={Boolean(
                  errors.email
                )}
                aria-describedby={
                  errors.email
                    ? `${emailId}-error`
                    : `${emailId}-hint`
                }
                className={getInputClassName(
                  Boolean(errors.email)
                )}
              />

            </div>

            {errors.email ? (
              <p
                id={`${emailId}-error`}
                role="alert"
                className="mt-2 flex items-center gap-1.5 text-xs text-red-400"
              >

                <AlertCircle
                  size={13}
                  className="shrink-0"
                />

                {errors.email}

              </p>
            ) : (
              <p
                id={`${emailId}-hint`}
                className="mt-2 text-xs text-muted"
              >
                Your email address is used to
                sign in to the Admin Control Room.
              </p>
            )}

          </div>

          {/* ========================================
              EMAIL CHANGE VERIFICATION
          ======================================== */}

          {isEmailChanged && (
            <div className="space-y-4 rounded-xl border border-amber-500/15 bg-amber-500/5 p-4 sm:p-5">

              <div className="flex items-start gap-3">

                <ShieldAlert
                  size={20}
                  className="mt-0.5 shrink-0 text-amber-400"
                />

                <div>

                  <h3 className="text-sm font-semibold text-amber-400">
                    Security Verification Required
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    To change your email address,
                    confirm your identity using
                    your current password.
                    Use the updated email address
                    for future sign-ins.
                  </p>

                </div>

              </div>

              {/* Current password */}

              <div>

                <label
                  htmlFor={passwordId}
                  className="mb-2 block text-sm font-medium text-cream"
                >
                  Current Password
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                  />

                  <input
                    id={passwordId}
                    name="currentPassword"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    value={form.currentPassword}
                    onChange={(event) =>
                      onChange(
                        "currentPassword",
                        event.target.value
                      )
                    }
                    placeholder="Enter current password"
                    autoComplete="current-password"
                    disabled={isDisabled}
                    required
                    aria-invalid={Boolean(
                      errors.currentPassword
                    )}
                    aria-describedby={
                      errors.currentPassword
                        ? `${passwordId}-error`
                        : undefined
                    }
                    className={`${getInputClassName(
                      Boolean(
                        errors.currentPassword
                      )
                    )} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (previous) => !previous
                      )
                    }
                    disabled={isDisabled}
                    aria-label={
                      showPassword
                        ? "Hide current password"
                        : "Show current password"
                    }
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-white/5 hover:text-khaki disabled:opacity-50"
                  >

                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}

                  </button>

                </div>

                {errors.currentPassword && (
                  <p
                    id={`${passwordId}-error`}
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-xs text-red-400"
                  >

                    <AlertCircle
                      size={13}
                      className="shrink-0"
                    />

                    {errors.currentPassword}

                  </p>
                )}

              </div>

            </div>
          )}

          {/* ========================================
              SUCCESS MESSAGE
          ======================================== */}

          {status === "success" && message && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4"
            >

              <CheckCircle2
                size={18}
                className="mt-0.5 shrink-0 text-emerald-400"
              />

              <div>

                <p className="text-sm font-medium text-emerald-400">
                  Profile Updated
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {message}
                </p>

              </div>

            </div>
          )}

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
                  Unable to Update Profile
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

        <div className="flex flex-col gap-4 border-t border-white/5 bg-black/5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">

          <p className="text-xs text-muted">

            {isSaving
              ? "Saving your profile..."
              : isDirty
                ? "You have unsaved profile changes."
                : "Your profile is up to date."}

          </p>

          <div className="flex flex-col gap-2 sm:flex-row">

            {/* Reset button */}

            <button
              type="button"
              onClick={handleReset}
              disabled={
                isDisabled ||
                (!isDirty &&
                  !form.currentPassword)
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium text-muted transition-all hover:border-khaki/20 hover:text-cream disabled:cursor-not-allowed disabled:opacity-40"
            >

              <RotateCcw size={15} />

              Reset

            </button>

            {/* Save button */}

            <button
              type="submit"
              disabled={
                !canSave || isDisabled
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-khaki px-5 py-2.5 text-sm font-semibold text-olive transition-all hover:bg-khaki/90 disabled:cursor-not-allowed disabled:opacity-40"
            >

              {isSaving ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <Save size={16} />
              )}

              {isSaving
                ? "Saving..."
                : "Save Changes"}

            </button>

          </div>

        </div>

      </form>

    </section>
  );
}