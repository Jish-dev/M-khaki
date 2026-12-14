
import { useState } from "react";

import {
  KeyRound,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  LoaderCircle,
  Circle,
} from "lucide-react";

import type {
  StudentPasswordForm,
  StudentActionState,
} from "../../types/studentAccount";

interface PasswordRequirement {
  id: string;
  label: string;
  satisfied: boolean;
}

interface Props {
  form: StudentPasswordForm;
  action: StudentActionState;
  requirements: PasswordRequirement[];
  score: number;
  passwordsMatch: boolean;
  isDirty: boolean;
  canReset: boolean;
  disabled: boolean;

  onChange: (
    field: keyof StudentPasswordForm,
    value: string
  ) => void;

  onReset: () => void;
  onConfirm: () => void;
}

// ========================================
// PASSWORD INPUT
// ========================================

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  disabled: boolean;
  autoComplete: string;
  onChange: (value: string) => void;
}

function PasswordInput({
  id,
  label,
  value,
  error,
  disabled,
  autoComplete,
  onChange,
}: PasswordInputProps) {
  const [visible, setVisible] =
    useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-cream"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible && value ? "text" : "password"}
          value={value}
          disabled={disabled}
          autoComplete={autoComplete}
          className="admin-input w-full pr-12"
          aria-invalid={Boolean(error)}
          onChange={(event) => {
            if (!event.target.value) {
              setVisible(false);
            }

            onChange(event.target.value);
          }}
        />

        <button
          type="button"
          disabled={disabled || !value}
          aria-label={
            visible
              ? `Hide ${label}`
              : `Show ${label}`
          }
          aria-pressed={visible && Boolean(value)}
          onClick={() =>
            setVisible((previous) => !previous)
          }
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-khaki disabled:opacity-40"
        >
          {visible && value ? (
            <EyeOff size={17} />
          ) : (
            <Eye size={17} />
          )}
        </button>
      </div>

      {error && (
        <p className="mt-2 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

// ========================================
// PASSWORD RESET FORM
// ========================================

export default function StudentPasswordResetForm({
  form,
  action,
  requirements,
  score,
  passwordsMatch,
  isDirty,
  canReset,
  disabled,
  onChange,
  onReset,
  onConfirm,
}: Props) {
  const saving = action.status === "saving";

  const totalRequirements =
    requirements.length;

  const percentage =
    totalRequirements > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (score / totalRequirements) * 100
          )
        )
      : 0;

  return (
    <section className="admin-panel p-5 sm:p-6">
      {/* HEADER */}

      <div className="mb-6 flex items-start gap-3">
        <div className="rounded-lg bg-khaki/10 p-3 text-khaki">
          <KeyRound size={20} />
        </div>

        <div>
          <h3 className="font-heading text-2xl font-semibold text-cream">
            Reset Student Password
          </h3>

          <p className="mt-1 text-sm text-muted">
            Set a new password for the student account.
          </p>
        </div>
      </div>

      {/* SECURITY NOTICE */}

      <div className="mb-5 flex items-start gap-3 rounded-lg border border-khaki/15 bg-khaki/5 p-4">
        <ShieldCheck
          size={19}
          className="mt-0.5 shrink-0 text-khaki"
        />

        <p className="text-xs leading-relaxed text-muted">
          Resetting the student password revokes existing
          authenticated student sessions. The administrator
          session and existing learning data remain unchanged.
        </p>
      </div>

      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();

          if (canReset && !disabled) {
            onConfirm();
          }
        }}
      >
        <PasswordInput
          id="student-reset-admin-password"
          label="Administrator password"
          value={form.adminPassword}
          error={action.errors.adminPassword}
          disabled={disabled}
          autoComplete="current-password"
          onChange={(value) =>
            onChange("adminPassword", value)
          }
        />

        <PasswordInput
          id="student-new-password"
          label="New student password"
          value={form.newPassword}
          error={action.errors.newPassword}
          disabled={disabled}
          autoComplete="new-password"
          onChange={(value) =>
            onChange("newPassword", value)
          }
        />

        {/* PASSWORD REQUIREMENTS */}

        <div className="space-y-4 rounded-xl border border-military bg-black/10 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-cream">
              Password Requirements
            </p>

            <span className="text-xs text-khaki">
              {score}/{totalRequirements}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Password requirements satisfied"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(percentage)}
            className="h-1.5 overflow-hidden rounded-full bg-military"
          >
            <div
              className="h-full rounded-full bg-khaki transition-all duration-300"
              style={{
                width: `${percentage}%`,
              }}
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {requirements.map((requirement) => (
              <div
                key={requirement.id}
                className={`flex items-center gap-2 text-xs ${
                  requirement.satisfied
                    ? "text-emerald-400"
                    : "text-muted"
                }`}
              >
                {requirement.satisfied ? (
                  <CheckCircle2
                    size={14}
                    className="shrink-0"
                  />
                ) : (
                  <Circle
                    size={14}
                    className="shrink-0"
                  />
                )}

                {requirement.label}
              </div>
            ))}
          </div>
        </div>

        <PasswordInput
          id="student-confirm-password"
          label="Confirm new password"
          value={form.confirmPassword}
          error={action.errors.confirmPassword}
          disabled={disabled}
          autoComplete="new-password"
          onChange={(value) =>
            onChange("confirmPassword", value)
          }
        />

        {form.confirmPassword && (
          <div className={`flex items-center gap-2 text-xs ${
            passwordsMatch
              ? "text-emerald-400"
              : "text-red-400"
          }`}>
            {passwordsMatch ? (
              <CheckCircle2 size={14} />
            ) : (
              <AlertCircle size={14} />
            )}

            {passwordsMatch
              ? "Passwords match"
              : "Passwords do not match"}
          </div>
        )}

        {/* RESPONSE MESSAGE */}

        {action.message && (
          <div
            role={action.status === "error" ? "alert" : "status"}
            className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${
              action.status === "success"
                ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
                : "border-red-500/20 bg-red-500/5 text-red-400"
            }`}
          >
            {action.status === "success" ? (
              <CheckCircle2
                size={17}
                className="shrink-0"
              />
            ) : (
              <AlertCircle
                size={17}
                className="shrink-0"
              />
            )}

            {action.message}
          </div>
        )}

        {/* ACTION BUTTONS */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5">
          <button
            type="button"
            disabled={!isDirty || saving}
            onClick={onReset}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-military px-4 text-xs font-medium text-muted hover:text-cream disabled:opacity-40"
          >
            <RotateCcw size={14} />
            Reset
          </button>

          <button
            type="submit"
            disabled={!canReset || disabled}
            className="admin-primary-button inline-flex h-10 items-center gap-2 whitespace-nowrap px-4 text-xs disabled:opacity-40"
          >
            {saving ? (
              <LoaderCircle
                size={15}
                className="animate-spin"
              />
            ) : (
              <KeyRound size={15} />
            )}

            {saving
              ? "Resetting..."
              : "Reset Password"}
          </button>
        </div>
      </form>
    </section>
  );
}
