
import {
  UserRoundPen,
  Save,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import type {
  StudentProfileForm as ProfileForm,
  StudentActionState,
} from "../../types/studentAccount";

interface Props {
  form: ProfileForm;
  action: StudentActionState;
  isDirty: boolean;
  isEmailChanged: boolean;
  canSave: boolean;
  disabled: boolean;

  onChange: (
    field: keyof ProfileForm,
    value: string
  ) => void;

  onReset: () => void;
  onSave: () => Promise<boolean>;
}

export default function StudentProfileForm({
  form,
  action,
  isDirty,
  isEmailChanged,
  canSave,
  disabled,
  onChange,
  onReset,
  onSave,
}: Props) {
  const saving = action.status === "saving";

  return (
    <section className="admin-panel p-5 sm:p-6">
      <div className="mb-6 flex items-start gap-3">
        <div className="rounded-lg bg-khaki/10 p-3 text-khaki">
          <UserRoundPen size={20} />
        </div>

        <div>
          <h3 className="font-heading text-2xl font-semibold text-cream">
            Profile Information
          </h3>
          <p className="mt-1 text-sm text-muted">
            Manage student name and email address.
          </p>
        </div>
      </div>

      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (canSave && !disabled) {
            void onSave();
          }
        }}
      >
        <div>
          <label
            htmlFor="student-name"
            className="mb-2 block text-sm font-medium text-cream"
          >
            Full name
          </label>

          <input
            id="student-name"
            type="text"
            className="admin-input w-full"
            value={form.name}
            maxLength={100}
            disabled={disabled}
            autoComplete="off"
            onChange={(event) =>
              onChange("name", event.target.value)
            }
          />

          {action.errors.name && (
            <p className="mt-2 text-xs text-red-400">
              {action.errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="student-email"
            className="mb-2 block text-sm font-medium text-cream"
          >
            Email address
          </label>

          <input
            id="student-email"
            type="email"
            className="admin-input w-full"
            value={form.email}
            maxLength={254}
            disabled={disabled}
            autoComplete="off"
            onChange={(event) =>
              onChange("email", event.target.value)
            }
          />

          {action.errors.email && (
            <p className="mt-2 text-xs text-red-400">
              {action.errors.email}
            </p>
          )}
        </div>

        {isEmailChanged && (
          <div className="space-y-3 rounded-lg border border-khaki/20 bg-khaki/5 p-4">
            <div className="flex items-start gap-2 text-xs leading-relaxed text-khaki">
              <AlertCircle
                size={16}
                className="mt-0.5 shrink-0"
              />
              Changing the email requires administrator
              verification and revokes existing student
              login sessions.
            </div>

            <label
              htmlFor="student-profile-admin-password"
              className="block text-sm font-medium text-cream"
            >
              Administrator password
            </label>

            <input
              id="student-profile-admin-password"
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
              <CheckCircle2 size={17} className="shrink-0" />
            ) : (
              <AlertCircle size={17} className="shrink-0" />
            )}
            {action.message}
          </div>
        )}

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
            disabled={!canSave || disabled}
            className="admin-primary-button inline-flex h-10 items-center gap-2 whitespace-nowrap px-4 text-xs disabled:opacity-40"
          >
            {saving ? (
              <LoaderCircle
                size={15}
                className="animate-spin"
              />
            ) : (
              <Save size={15} />
            )}

            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </section>
  );
}
