
import {
  useEffect,
} from "react";

import {
  useBlocker,
} from "react-router-dom";

import {
  Fingerprint,
  Globe2,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  LockKeyhole,
  Clock3,
  ShieldCheck,
  Database,
} from "lucide-react";

import SettingsSection from "../../components/settings/SettingsSection";

import SettingsField, {
  SETTINGS_INPUT_CLASS,
} from "../../components/settings/SettingsField";

import SettingsSaveBar from "../../components/settings/SettingsSaveBar";

import useGeneralSettings from "../../hooks/useGeneralSettings";

import {
  DATE_FORMAT_OPTIONS,
} from "../../types/settings";

import type {
  DateFormat,
} from "../../types/settings";

// ========================================
// HELPERS
// ========================================

function formatUpdatedAt(
  value: string
) {
  const date = new Date(value);

  if (
    Number.isNaN(date.getTime())
  ) {
    return "Unavailable";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }
  ).format(date);
}

function LockedField({
  value,
  id,
  descriptionId,
}: {
  value: string;
  id: string;
  descriptionId: string;
}) {
  return (
    <div className="relative">
      <input
        id={id}
        aria-describedby={descriptionId}
        readOnly
        value={value}
        className={`
          ${SETTINGS_INPUT_CLASS}
          cursor-default pr-10
          text-[#9CA394]
        `}
      />

      <LockKeyhole
        size={15}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#9CA394]/60"
      />
    </div>
  );
}

// ========================================
// PAGE
// ========================================

export default function GeneralSettings() {
  const {
    settings,
    form,

    loading,
    refreshing,
    saving,
    busy,

    error,
    notice,
    conflict,
    fieldErrors,

    isDirty,
    canSave,

    updateBranding,
    updateRegional,

    resetChanges,
    refreshSettings,
    saveSettings,
  } = useGeneralSettings();

  // ========================================
  // NAVIGATION PROTECTION
  // ========================================

  const blocker = useBlocker(
    ({
      currentLocation,
      nextLocation,
    }) =>
      (isDirty || saving) &&
      (
        currentLocation.pathname !==
          nextLocation.pathname ||
        currentLocation.search !==
          nextLocation.search
      )
  );

  useEffect(() => {
    if (
      blocker.state !== "blocked"
    ) {
      return;
    }

    if (saving) {
      blocker.reset();

      return;
    }

    const shouldLeave =
      window.confirm(
        "You have unsaved settings. Leave without saving?"
      );

    if (shouldLeave) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [blocker, saving]);

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <div className="space-y-5">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="animate-pulse rounded-2xl border border-white/[0.07] bg-[#20271E] p-6"
          >
            <div className="mb-6 h-5 w-40 rounded bg-white/5" />

            <div className="space-y-4">
              {[1, 2, 3].map(
                (field) => (
                  <div
                    key={field}
                    className="space-y-2"
                  >
                    <div className="h-3 w-24 rounded bg-white/5" />

                    <div className="h-11 rounded-xl bg-white/5" />
                  </div>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // ========================================
  // INITIAL LOAD ERROR
  // ========================================

  if (!settings || !form) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#20271E] px-6 py-16 text-center">
        <AlertCircle
          size={35}
          strokeWidth={1.5}
          className="mx-auto text-red-400"
        />

        <h3 className="mt-4 text-lg font-semibold text-[#F5F1E7]">
          Unable to load settings
        </h3>

        <p className="mx-auto mt-2 max-w-sm text-sm text-[#9CA394]">
          {error ||
            "Platform settings are unavailable."}
        </p>

        <button
          type="button"
          onClick={() =>
            void refreshSettings()
          }
          disabled={busy}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#C3B091] px-5 py-3 text-sm font-semibold text-[#161B15] disabled:opacity-50"
        >
          <RefreshCw size={15} />

          Try Again
        </button>
      </div>
    );
  }

  // ========================================
  // MAIN FORM
  // ========================================

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();

        void saveSettings();
      }}
      className="space-y-5"
    >
      {/* CONFIGURATION SUMMARY */}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#20271E] px-4 py-3">
        <div className="flex items-center gap-3">
          <Database
            size={18}
            className="text-[#C3B091]"
          />

          <div>
            <p className="text-xs font-medium text-[#F5F1E7]">
              Platform Configuration
            </p>

            <p className="mt-0.5 text-[11px] text-[#9CA394]">
              Version {settings.version}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void refreshSettings()
          }
          className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-[#9CA394] hover:bg-white/5 hover:text-[#F5F1E7] disabled:opacity-40"
        >
          {refreshing ? (
            <LoaderCircle
              size={14}
              className="animate-spin"
            />
          ) : (
            <RefreshCw size={14} />
          )}

          Refresh
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className={`
            flex items-start gap-3
            rounded-xl border p-4
            ${
              conflict
                ? "border-amber-400/20 bg-amber-400/5 text-amber-400"
                : "border-red-400/20 bg-red-400/5 text-red-400"
            }
          `}
        >
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <div>
            <p className="text-sm font-medium">
              {conflict
                ? "Reload required"
                : "Settings error"}
            </p>

            <p className="mt-1 text-xs leading-relaxed">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-[#829B72]/20 bg-[#829B72]/5 p-4 text-[#829B72]"
        >
          <CheckCircle2
            size={18}
            className="shrink-0"
          />

          <p className="text-sm">
            {notice}
          </p>
        </div>
      )}

      <fieldset
        disabled={busy || conflict}
        className="min-w-0 space-y-5"
      >
        {/* PLATFORM INFORMATION */}

        <SettingsSection
          title="Platform Information"
          description="Manage your application identity and branding."
          icon={Fingerprint}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <SettingsField
              label="Application Name"
              required
              description="The primary display name of your platform."
              error={
                fieldErrors[
                  "branding.applicationName"
                ]
              }
              className="sm:col-span-2"
            >
              {(id, descriptionId) => (
                <input
                  id={id}
                  aria-describedby={
                    descriptionId
                  }
                  aria-invalid={
                    Boolean(
                      fieldErrors[
                        "branding.applicationName"
                      ]
                    )
                  }
                  required
                  type="text"
                  maxLength={100}
                  value={
                    form.branding.applicationName
                  }
                  onChange={(event) =>
                    updateBranding(
                      "applicationName",
                      event.target.value
                    )
                  }
                  className={
                    SETTINGS_INPUT_CLASS
                  }
                />
              )}
            </SettingsField>

            <SettingsField
              label="English Tagline"
              error={
                fieldErrors[
                  "branding.tagline"
                ]
              }
              className="sm:col-span-2"
            >
              {(id, descriptionId) => (
                <input
                  id={id}
                  aria-describedby={
                    descriptionId
                  }
                  type="text"
                  maxLength={200}
                  value={
                    form.branding.tagline
                  }
                  onChange={(event) =>
                    updateBranding(
                      "tagline",
                      event.target.value
                    )
                  }
                  className={
                    SETTINGS_INPUT_CLASS
                  }
                />
              )}
            </SettingsField>

            <SettingsField
              label="Malayalam Tagline"
              error={
                fieldErrors[
                  "branding.taglineMl"
                ]
              }
              className="sm:col-span-2"
            >
              {(id, descriptionId) => (
                <input
                  id={id}
                  aria-describedby={
                    descriptionId
                  }
                  lang="ml"
                  type="text"
                  maxLength={200}
                  value={
                    form.branding.taglineMl
                  }
                  onChange={(event) =>
                    updateBranding(
                      "taglineMl",
                      event.target.value
                    )
                  }
                  className={`
                    ${SETTINGS_INPUT_CLASS}
                    font-malayalam
                  `}
                />
              )}
            </SettingsField>

            <SettingsField
              label="Platform Description"
              description={`${form.branding.description.length}/1000 characters`}
              error={
                fieldErrors[
                  "branding.description"
                ]
              }
              className="sm:col-span-2"
            >
              {(id, descriptionId) => (
                <textarea
                  id={id}
                  aria-describedby={
                    descriptionId
                  }
                  rows={4}
                  maxLength={1000}
                  value={
                    form.branding.description
                  }
                  onChange={(event) =>
                    updateBranding(
                      "description",
                      event.target.value
                    )
                  }
                  className={`
                    ${SETTINGS_INPUT_CLASS}
                    min-h-28 resize-y
                  `}
                />
              )}
            </SettingsField>

            <SettingsField
              label="Established Year"
              required
              description="Year the platform was established."
              error={
                fieldErrors[
                  "branding.establishedYear"
                ]
              }
            >
              {(id, descriptionId) => (
                <input
                  id={id}
                  aria-describedby={
                    descriptionId
                  }
                  type="number"
                  required
                  min={2000}
                  max={2100}
                  step={1}
                  value={
                    Number.isFinite(
                      form.branding.establishedYear
                    )
                      ? form.branding.establishedYear
                      : ""
                  }
                  onChange={(event) =>
                    updateBranding(
                      "establishedYear",
                      event.target.valueAsNumber
                    )
                  }
                  className={
                    SETTINGS_INPUT_CLASS
                  }
                />
              )}
            </SettingsField>
          </div>
        </SettingsSection>

        {/* REGIONAL SETTINGS */}

        <SettingsSection
          title="Regional Settings"
          description="Configure language and regional preferences."
          icon={Globe2}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <SettingsField
              label="Interface Language"
              description="Currently supported interface language."
            >
              {(id, descriptionId) => (
                <LockedField
                  id={id}
                  descriptionId={
                    descriptionId
                  }
                  value="English"
                />
              )}
            </SettingsField>

            <SettingsField
              label="Learning Language"
              description="Primary language for study content."
            >
              {(id, descriptionId) => (
                <LockedField
                  id={id}
                  descriptionId={
                    descriptionId
                  }
                  value="Malayalam"
                />
              )}
            </SettingsField>

            <SettingsField
              label="Timezone"
              description="Mission schedule follows Indian Standard Time."
            >
              {(id, descriptionId) => (
                <LockedField
                  id={id}
                  descriptionId={
                    descriptionId
                  }
                  value="Asia/Kolkata (IST)"
                />
              )}
            </SettingsField>

            <SettingsField
              label="Date Format"
              description="Preferred date display format."
              error={
                fieldErrors[
                  "regional.dateFormat"
                ]
              }
            >
              {(id, descriptionId) => (
                <select
                  id={id}
                  aria-describedby={
                    descriptionId
                  }
                  value={
                    form.regional.dateFormat
                  }
                  onChange={(event) =>
                    updateRegional(
                      "dateFormat",
                      event.target.value as DateFormat
                    )
                  }
                  className={
                    SETTINGS_INPUT_CLASS
                  }
                >
                  {DATE_FORMAT_OPTIONS.map(
                    (option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                        {" — "}
                        {option.example}
                      </option>
                    )
                  )}
                </select>
              )}
            </SettingsField>
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#C3B091]/10 bg-[#C3B091]/5 p-4">
            <ShieldCheck
              size={18}
              className="mt-0.5 shrink-0 text-[#C3B091]"
            />

            <p className="text-xs leading-relaxed text-[#9CA394]">
              Interface language, learning
              language and timezone are locked
              to the currently supported
              platform configuration.
              Existing mission schedules and
              learning progress remain unchanged.
            </p>
          </div>
        </SettingsSection>
      </fieldset>

      {/* SETTINGS METADATA */}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-1 text-[11px] text-[#9CA394]">
        <div className="flex items-center gap-2">
          <Clock3 size={13} />

          Last updated:{" "}
          {formatUpdatedAt(
            settings.updatedAt
          )}
        </div>

        <div className="flex items-center gap-2">
          <ShieldCheck size={13} />

          Admin-only configuration
        </div>
      </div>

      {/* SAVE BAR */}

      <SettingsSaveBar
        isDirty={isDirty}
        saving={saving}
        busy={busy}
        canSave={canSave}
        conflict={conflict}
        onReset={resetChanges}
        onRefresh={() =>
          void refreshSettings()
        }
      />
    </form>
  );
}
