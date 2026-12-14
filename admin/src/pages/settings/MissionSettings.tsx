import {
  useState,
} from "react";

import {
  useBlocker,
} from "react-router-dom";

import {
  ShieldCheck,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";

import useMissionSettings from "../../hooks/useMissionSettings";

import MissionOverview from "../../components/settings/MissionOverview";

import MissionGeneralForm from "../../components/settings/MissionGeneralForm";

import MissionStudyForm from "../../components/settings/MissionStudyForm";

import MissionExamForm from "../../components/settings/MissionExamForm";

import MissionPhaseEditor from "../../components/settings/MissionPhaseEditor";

import MissionSaveBar from "../../components/settings/MissionSaveBar";

import SettingsConfirmationDialog from "../../components/settings/SettingsConfirmationDialog";

import usePlatformSettings from "../../hooks/usePlatformSettings";

import {
  formatPlatformDateTime,
} from "../../utils/platformDate";

// ========================================
// CONFIRMATION TYPES
// ========================================

type ConfirmationType =
  | "reset"
  | "refresh"
  | "save"
  | null;

// ========================================
// MAIN PAGE
// ========================================

export default function MissionSettings() {
  const mission =
    useMissionSettings();

  const { regional } = usePlatformSettings();

  const [
    confirmation,
    setConfirmation,
  ] = useState<ConfirmationType>(null);

  const busy =
    mission.saving ||
    mission.refreshing ||
    mission.loading;

  // ======================================
  // PROTECT INTERNAL NAVIGATION
  // ======================================

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      (
        mission.isDirty ||
        mission.saving ||
        mission.refreshing
      ) &&
      (
        currentLocation.pathname !==
          nextLocation.pathname ||
        currentLocation.search !==
          nextLocation.search
      )
  );

  // ======================================
  // REFRESH HANDLER
  // ======================================

  const handleRefresh = () => {
    if (busy) {
      return;
    }

    if (mission.isDirty) {
      setConfirmation("refresh");

      return;
    }

    void mission.refreshSettings();
  };

  // ======================================
  // CONFIRM ACTION
  // ======================================

  const handleConfirm = async () => {
    if (busy) return;

    const action = confirmation;

    setConfirmation(null);

    if (action === "reset") {
      mission.resetChanges();

      return;
    }

    if (action === "refresh") {
      await mission.refreshSettings(true);

      return;
    }

    if (action === "save") {
      await mission.saveSettings();
    }
  };

  // ======================================
  // LOADING STATE
  // ======================================

  if (
    mission.loading &&
    !mission.configuration
  ) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3">
        <LoaderCircle
          size={28}
          className="animate-spin text-[#C3B091]"
        />

        <p className="text-sm text-[#9CA394]">
          Loading mission configuration...
        </p>
      </div>
    );
  }

  // ======================================
  // INITIAL ERROR STATE
  // ======================================

  if (
    !mission.configuration ||
    !mission.settings
  ) {
    return (
      <div className="rounded-xl border border-[#35402D] bg-[#20271E] p-8 text-center">
        <AlertCircle
          size={30}
          className="mx-auto text-red-400"
        />

        <h2 className="mt-4 text-lg font-semibold text-[#F5F1E7]">
          Configuration Unavailable
        </h2>

        <p className="mt-2 text-sm text-[#9CA394]">
          {mission.error ??
            "Unable to load mission settings."}
        </p>

        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void mission.refreshSettings()
          }
          className="mx-auto mt-5 flex items-center gap-2 rounded-lg bg-[#C3B091] px-4 py-2.5 text-sm font-medium text-[#161B15] disabled:opacity-50"
        >
          <RefreshCw size={16} />

          Try Again
        </button>
      </div>
    );
  }

  const configuration =
    mission.configuration;

  // ======================================
  // CONFIRMATION CONTENT
  // ======================================

  const dialogContent = {
    reset: {
      title: "Reset Changes?",
      description:
        "Your unsaved changes will be discarded. The last loaded configuration will be restored.",
      action: "Reset Changes",
    },

    refresh: {
      title: "Reload Configuration?",
      description:
        "Unsaved changes will be discarded and the latest saved configuration will be loaded from the server.",
      action: "Reload Settings",
    },

    save: {
      title: "Save Mission Configuration?",
      description:
        "These settings will be stored as defaults for future mission enrollment. Existing student plans and progress will not be modified.",
      action: "Save Configuration",
    },
  };

  const activeDialog =
    confirmation
      ? dialogContent[confirmation]
      : null;

  return (
    <div className="space-y-5 pb-5">
      {/* ==================================
          PAGE HEADER
      ================================== */}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#35402D] bg-[#20271E]">
            <ShieldCheck
              size={23}
              className="text-[#C3B091]"
            />
          </div>

          <div>
            <h1 className="text-xl font-semibold text-[#F5F1E7]">
              Mission Configuration
            </h1>

            <p className="mt-1 text-sm text-[#9CA394]">
              Manage mission objectives,
              study targets and learning phases.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleRefresh}
          className="flex items-center gap-2 rounded-lg border border-[#35402D] bg-[#20271E] px-3 py-2 text-xs text-[#F5F1E7] transition hover:border-[#C3B091] disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            className={
              mission.refreshing
                ? "animate-spin"
                : ""
            }
          />

          Refresh
        </button>
      </div>

      {/* ==================================
          CONFIGURATION SCOPE
      ================================== */}

      <div className="flex items-start gap-3 rounded-lg border border-[#35402D] bg-[#20271E] p-3">
        <Info
          size={18}
          className="mt-0.5 shrink-0 text-[#C3B091]"
        />

        <div>
          <p className="text-sm font-medium text-[#F5F1E7]">
            Default Mission Configuration
          </p>

          <p className="mt-1 text-xs leading-relaxed text-[#9CA394]">
            These settings are intended for
            future student missions. Existing
            study plans, completed tasks and
            progress will remain unchanged.
            Automatic enrollment integration
            is not yet enabled.
          </p>
        </div>
      </div>

      {/* ==================================
          ERROR FEEDBACK
      ================================== */}

      {mission.error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-3"
        >
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <div className="flex-1">
            <p className="text-sm text-red-300">
              {mission.error}
            </p>

            {mission.hasConflict && (
              <button
                type="button"
                disabled={busy}
                onClick={handleRefresh}
                className="mt-2 text-xs font-medium text-[#C3B091] underline"
              >
                Reload latest configuration
              </button>
            )}
          </div>

          {!mission.hasConflict && (
            <button
              type="button"
              aria-label="Dismiss error"
              onClick={
                mission.clearMessages
              }
              className="text-red-400"
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}

      {/* ==================================
          SUCCESS FEEDBACK
      ================================== */}

      {mission.successMessage && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-lg border border-[#829B72]/30 bg-[#829B72]/5 p-3"
        >
          <CheckCircle2
            size={18}
            className="shrink-0 text-[#829B72]"
          />

          <p className="flex-1 text-sm text-[#F5F1E7]">
            {mission.successMessage}
          </p>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={
              mission.clearMessages
            }
            className="text-[#9CA394]"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ==================================
          OVERVIEW
      ================================== */}

      <MissionOverview
        preview={mission.preview}
      />

      {/* ==================================
          CONFIGURATION FORMS
      ================================== */}

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <MissionGeneralForm
          general={configuration.general}
          endDate={
            mission.preview?.endDate ??
            null
          }
          errors={mission.errors}
          disabled={busy}
          onChange={mission.updateGeneral}
        />

        <MissionStudyForm
          study={configuration.study}
          totalDays={
            configuration.general.totalDays
          }
          errors={mission.errors}
          disabled={busy}
          onChange={mission.updateStudy}
        />
      </div>

      <MissionExamForm
        exam={configuration.exam}
        errors={mission.errors}
        disabled={busy}
        onChange={mission.updateExam}
        onToggleExam={
          mission.toggleExamType
        }
      />

      <MissionPhaseEditor
        phases={configuration.phases}
        phasePreviews={
          mission.preview?.phases ?? []
        }
        totalDays={
          configuration.general.totalDays
        }
        dailyMinutes={
          configuration.study.dailyMinutes
        }
        errors={mission.errors}
        disabled={busy}
        onUpdatePhase={
          mission.updatePhase
        }
        onUpdateBoundary={
          mission.updatePhaseBoundary
        }
      />

      {/* ==================================
          VALIDATION SUMMARY
      ================================== */}

      {Object.keys(mission.errors).length >
        0 && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/20 bg-red-500/5 p-4"
        >
          <p className="mb-2 text-sm font-medium text-red-300">
            Configuration validation
          </p>

          <ul className="space-y-1">
            {Object.entries(
              mission.errors
            ).map(([field, message]) => (
              <li
                key={field}
                className="text-xs text-red-300"
              >
                {message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ==================================
          SAVED CONFIGURATION INFORMATION
      ================================== */}

      <div className="flex flex-wrap justify-between gap-2 px-1 text-xs text-[#9CA394]">
        <span>
          Configuration Version:{" "}
          {mission.settings.version}
        </span>

        <span>
          Last updated:{" "}
          {formatPlatformDateTime(
            mission.settings.updatedAt,
            {
              dateFormat: regional.dateFormat,
              timezone: regional.timezone,
            }
          )}
        </span>
      </div>

      {/* ==================================
          SAVE BAR
      ================================== */}

      <MissionSaveBar
        isDirty={mission.isDirty}
        isValid={mission.isValid}
        canSave={mission.canSave}
        saving={mission.saving}
        refreshing={mission.refreshing}
        hasConflict={mission.hasConflict}
        onSave={() =>
          setConfirmation("save")
        }
        onReset={() =>
          setConfirmation("reset")
        }
      />

      {/* SETTINGS CONFIRMATION */}
      <SettingsConfirmationDialog
        open={Boolean(activeDialog) && blocker.state !== "blocked"}
        title={activeDialog?.title ?? ""}
        description={activeDialog?.description ?? ""}
        confirmLabel={activeDialog?.action ?? "Confirm"}
        destructive={confirmation === "reset" || confirmation === "refresh"}
        confirmDisabled={busy || (confirmation === "save" && !mission.canSave)}
        onCancel={() => setConfirmation(null)}
        onConfirm={() => void handleConfirm()}
      />

      {/* UNSAVED NAVIGATION CONFIRMATION */}
      <SettingsConfirmationDialog
        open={blocker.state === "blocked"}
        title={busy ? "Request In Progress" : "Unsaved Changes"}
        description={
          busy
            ? "Please wait until the current request is completed."
            : "Leaving this page will discard any unsaved mission configuration changes."
        }
        confirmLabel="Leave Page"
        cancelLabel="Stay Here"
        destructive
        confirmDisabled={busy}
        onCancel={() => {
          setConfirmation(null);
          if (blocker.state === "blocked") blocker.reset();
        }}
        onConfirm={() => {
          if (blocker.state === "blocked" && !busy) {
            setConfirmation(null);
            blocker.proceed();
          }
        }}
      />
    </div>
  );
}
