
import {
  ShieldCheck,
  ShieldOff,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  LoaderCircle,
} from "lucide-react";

import type {
  StudentAccount,
  StudentStatusForm,
  StudentActionState,
} from "../../types/studentAccount";

interface Props {
  account: StudentAccount;
  form: StudentStatusForm;
  action: StudentActionState;
  isDirty: boolean;
  canUpdate: boolean;
  disabled: boolean;

  onChange: <K extends keyof StudentStatusForm>(
    field: K,
    value: StudentStatusForm[K]
  ) => void;

  onReset: () => void;
  onConfirm: () => void;
}

export default function StudentAccountStatus({
  account,
  form,
  action,
  isDirty,
  canUpdate,
  disabled,
  onChange,
  onReset,
  onConfirm,
}: Props) {
  const saving = action.status === "saving";

  const isStatusChanged =
    form.isActive !== account.isActive;

  return (
    <section className="admin-panel p-5 sm:p-6">
      {/* HEADER */}

      <div className="mb-5 flex items-start gap-3">
        <div className="rounded-lg bg-khaki/10 p-3 text-khaki">
          <ShieldCheck size={20} />
        </div>

        <div>
          <h3 className="font-heading text-2xl font-semibold text-cream">
            Account Access
          </h3>

          <p className="mt-1 text-sm text-muted">
            Manage student login permissions.
          </p>
        </div>
      </div>

      {/* CURRENT STATUS */}

      <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-military bg-black/10 p-4">
        <div>
          <p className="text-xs text-muted">
            Current status
          </p>

          <p className={`mt-1 text-sm font-semibold ${
            account.isActive
              ? "text-emerald-400"
              : "text-red-400"
          }`}>
            {account.isActive
              ? "Active Account"
              : "Inactive Account"}
          </p>
        </div>

        {account.isActive ? (
          <ShieldCheck
            size={24}
            className="text-emerald-400"
          />
        ) : (
          <ShieldOff
            size={24}
            className="text-red-400"
          />
        )}
      </div>

      {/* STATUS FORM */}

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();

          if (canUpdate && !disabled) {
            onConfirm();
          }
        }}
      >
        <div>
          <label
            htmlFor="student-account-status"
            className="mb-2 block text-sm font-medium text-cream"
          >
            Account status
          </label>

          <select
            id="student-account-status"
            value={form.isActive ? "active" : "inactive"}
            disabled={disabled}
            className="admin-input w-full"
            onChange={(event) =>
              onChange(
                "isActive",
                event.target.value === "active"
              )
            }
          >
            <option value="active">
              Active
            </option>

            <option value="inactive">
              Inactive
            </option>
          </select>

          {action.errors.isActive && (
            <p className="mt-2 text-xs text-red-400">
              {action.errors.isActive}
            </p>
          )}
        </div>

        {/* ADMIN VERIFICATION */}

        {isStatusChanged && (
          <div className="space-y-3">
            <div className={`flex items-start gap-2 rounded-lg border p-3 text-xs leading-relaxed ${
              form.isActive
                ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
                : "border-red-500/20 bg-red-500/5 text-red-400"
            }`}>
              <AlertCircle
                size={16}
                className="mt-0.5 shrink-0"
              />

              {form.isActive
                ? "The student will be able to sign in again."
                : "Student login access will be disabled and existing authenticated sessions will be revoked. Study data will be preserved."}
            </div>

            <label
              htmlFor="student-status-admin-password"
              className="block text-sm font-medium text-cream"
            >
              Administrator password
            </label>

            <input
              id="student-status-admin-password"
              type="password"
              autoComplete="current-password"
              className="admin-input w-full"
              value={form.adminPassword}
              disabled={disabled}
              onChange={(event) =>
                onChange(
                  "adminPassword",
                  event.target.value
                )
              }
            />

            {action.errors.adminPassword && (
              <p className="text-xs text-red-400">
                {action.errors.adminPassword}
              </p>
            )}
          </div>
        )}

        {/* ACTION MESSAGE */}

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
            disabled={!canUpdate || disabled}
            className={`inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
              form.isActive
                ? "bg-khaki text-olive hover:brightness-110"
                : "bg-red-600 text-white hover:bg-red-700"
            }`}
          >
            {saving ? (
              <LoaderCircle
                size={15}
                className="animate-spin"
              />
            ) : form.isActive ? (
              <ShieldCheck size={15} />
            ) : (
              <ShieldOff size={15} />
            )}

            {saving
              ? "Updating..."
              : !isStatusChanged
                ? "Update Status"
                : form.isActive
                  ? "Activate Account"
                  : "Deactivate Account"}
          </button>
        </div>
      </form>
    </section>
  );
}
