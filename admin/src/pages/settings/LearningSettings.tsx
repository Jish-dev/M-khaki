import {
  useState,
} from "react";

import {
  useBlocker,
} from "react-router-dom";

import {
  BookOpen,
  RefreshCw,
  Users,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Clock3,
  Database,
  X,
} from "lucide-react";

import {
  motion,
} from "motion/react";

import useLearningSettings
  from "../../hooks/useLearningSettings";

import usePlatformSettings
  from "../../hooks/usePlatformSettings";

import LearningOverview
  from "../../components/settings/LearningOverview";

import LessonCompletionForm
  from "../../components/settings/LessonCompletionForm";

import ReadingProgressForm
  from "../../components/settings/ReadingProgressForm";

import RevisionSettingsForm
  from "../../components/settings/RevisionSettingsForm";

import LearningSaveBar
  from "../../components/settings/LearningSaveBar";

import SettingsConfirmationDialog
  from "../../components/settings/SettingsConfirmationDialog";

// ========================================
// CONFIRMATION TYPE
// ========================================

type ConfirmationType =
  | "save"
  | "reset"
  | "refresh"
  | null;

// ========================================
// LEARNING SETTINGS PAGE
// ========================================

export default function LearningSettings() {
  const learning =
    useLearningSettings();

  const { regional } =
    usePlatformSettings();

  const [
    confirmation,
    setConfirmation,
  ] = useState<ConfirmationType>(
    null
  );

  const busy =
    learning.loading ||
    learning.saving ||
    learning.refreshing;

  // ======================================
  // NAVIGATION PROTECTION
  // ======================================

  const blocker = useBlocker(
    ({
      currentLocation,
      nextLocation,
    }) => {
      const locationChanged =
        currentLocation.pathname !==
          nextLocation.pathname ||
        currentLocation.search !==
          nextLocation.search;

      return (
        locationChanged &&
        (
          learning.isDirty ||
          learning.saving ||
          learning.refreshing
        )
      );
    }
  );

  // ======================================
  // REFRESH HANDLER
  // ======================================

  function handleRefresh() {
    if (busy) {
      return;
    }

    if (learning.isDirty) {
      setConfirmation("refresh");

      return;
    }

    void learning.refreshSettings();
  }

  // ======================================
  // CONFIRMATION HANDLER
  // ======================================

  function handleConfirm() {
    if (busy) {
      return;
    }

    const action = confirmation;

    setConfirmation(null);

    if (action === "save") {
      if (learning.configuration?.completion.mode !== "manual" ||
          learning.configuration.completion.assessmentRequired) return;
      void learning.saveSettings();

      return;
    }

    if (action === "reset") {
      learning.resetChanges();

      return;
    }

    if (action === "refresh") {
      void learning.refreshSettings(
        true
      );
    }
  }

  // ======================================
  // NAVIGATION HANDLERS
  // ======================================

  function handleStay() {
    setConfirmation(null);

    if (blocker.state === "blocked") {
      blocker.reset();
    }
  }

  function handleLeave() {
    if (
      blocker.state === "blocked" &&
      !learning.saving &&
      !learning.refreshing
    ) {
      setConfirmation(null);

      blocker.proceed();
    }
  }

  // ======================================
  // CONFIRMATION CONFIGURATION
  // ======================================

  const confirmationDetails =
    confirmation === "save"
      ? {
          title:
            "Save Learning Configuration?",

          description:
            "This will update global learning policies. Existing student progress and saved preferences will not be reset.",

          confirmLabel:
            "Save Configuration",

          destructive: false,
        }
      : confirmation === "reset"
        ? {
            title:
              "Discard Unsaved Changes?",

            description:
              "Your unsaved changes will be discarded and the last loaded configuration will be restored.",

            confirmLabel:
              "Reset Changes",

            destructive: true,
          }
        : {
            title:
              "Refresh Learning Settings?",

            description:
              "Unsaved changes will be discarded and the latest configuration will be loaded from the server.",

            confirmLabel:
              "Refresh Settings",

            destructive: true,
          };

  // ======================================
  // INITIAL LOADING
  // ======================================

  if (
    learning.loading &&
    !learning.configuration
  ) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-[#35402D] bg-[#20271E]">
        <LoaderCircle
          size={30}
          className="animate-spin text-[#C3B091]"
        />

        <h2 className="mt-4 text-base font-semibold text-[#F5F1E7]">
          Loading Learning Settings
        </h2>

        <p className="mt-2 text-sm text-[#9CA394]">
          Retrieving global configuration...
        </p>
      </div>
    );
  }

  // ======================================
  // INITIAL LOAD ERROR
  // ======================================

  if (
    !learning.configuration ||
    !learning.settings
  ) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-[#35402D] bg-[#20271E] p-6 text-center">
        <AlertCircle
          size={34}
          className="text-red-400"
        />

        <h2 className="mt-4 text-lg font-semibold text-[#F5F1E7]">
          Unable to Load Learning Settings
        </h2>

        <p
          role="alert"
          className="mt-2 max-w-md text-sm text-[#9CA394]"
        >
          {learning.error ||
            "Learning configuration is unavailable."}
        </p>

        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void learning.refreshSettings(
              true
            )
          }
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#C3B091] px-4 py-2.5 text-sm font-semibold text-[#161B15] disabled:opacity-50"
        >
          <RefreshCw size={16} />

          Try Again
        </button>
      </div>
    );
  }

  // ======================================
  // CONFIGURATION
  // ======================================

  const configuration =
    learning.configuration;

  const unsupportedPolicy =
    configuration.completion.mode !== "manual" ||
    configuration.completion.assessmentRequired;

  const canSave = learning.canSave && !unsupportedPolicy;

  const validationEntries =
    Object.entries(
      learning.errors
    );

  // ======================================
  // PLATFORM DATE FORMAT
  // ======================================

  const updatedDate = new Date(
    learning.settings.updatedAt
  );

  let lastUpdated = "—";

  if (
    Number.isFinite(
      updatedDate.getTime()
    )
  ) {
    const parts =
      new Intl.DateTimeFormat(
        "en-GB",
        {
          timeZone:
            regional.timezone,

          day: "2-digit",

          month: "2-digit",

          year: "numeric",
        }
      ).formatToParts(updatedDate);

    const day =
      parts.find(
        (part) => part.type === "day"
      )?.value;

    const month =
      parts.find(
        (part) => part.type === "month"
      )?.value;

    const year =
      parts.find(
        (part) => part.type === "year"
      )?.value;

    if (day && month && year) {
      const formattedDate =
        regional.dateFormat ===
        "YYYY-MM-DD"
          ? `${year}-${month}-${day}`
          : regional.dateFormat ===
              "DD-MM-YYYY"
            ? `${day}-${month}-${year}`
            : `${day}/${month}/${year}`;

      const formattedTime =
        new Intl.DateTimeFormat(
          "en-GB",
          {
            timeZone:
              regional.timezone,

            hour: "2-digit",

            minute: "2-digit",

            hour12: true,
          }
        ).format(updatedDate);

      lastUpdated =
        `${formattedDate}, ${formattedTime}`;
    }
  }

  // ======================================
  // PAGE
  // ======================================

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 5,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.2,
      }}
      className="space-y-5 pb-4"
    >
      {/* =================================
          PAGE HEADER
      ================================= */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#35402D] bg-[#20271E]">
            <BookOpen
              size={23}
              className="text-[#C3B091]"
            />
          </div>

          <div>
            <h1
              className="text-2xl font-bold uppercase tracking-wide text-[#F5F1E7]"
              style={{
                fontFamily:
                  "'Barlow Condensed', sans-serif",
              }}
            >
              Learning Settings
            </h1>

            <p className="mt-1 text-xs text-[#9CA394]">
              Manage platform-wide
              learning configuration.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleRefresh}
          className="inline-flex items-center gap-2 rounded-lg border border-[#35402D] bg-[#20271E] px-4 py-2.5 text-xs font-medium text-[#C3B091] transition hover:bg-[#35402D] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={
              learning.refreshing
                ? "animate-spin"
                : ""
            }
          />

          {learning.refreshing
            ? "Refreshing..."
            : "Refresh"}
        </button>
      </div>

      {/* =================================
          MULTI-STUDENT INFORMATION
      ================================= */}

      <div className="flex items-start gap-3 rounded-xl border border-[#829B72]/25 bg-[#35402D]/30 p-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#35402D]">
          <Users
            size={19}
            className="text-[#C3B091]"
          />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-[#C3B091]">
            Multi-Student Learning
            Configuration
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-[#9CA394]">
            Manage global completion, progress and
            revision policies. Personal preferences
            belong in the student application.
          </p>

          <p className="mt-2 text-xs text-[#C3B091]/80">
            Student policy enforcement
            will be activated after
            authentication and data
            isolation integration.
          </p>
        </div>
      </div>

      {/* =================================
          ERROR MESSAGE
      ================================= */}

      {learning.error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/5 p-4"
        >
          <AlertCircle
            size={19}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <div className="flex-1">
            <h3 className="text-sm font-semibold text-red-400">
              {learning.hasConflict
                ? "Configuration Conflict"
                : "Configuration Error"}
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-red-300/80">
              {learning.error}
            </p>

            {learning.hasConflict && (
              <button
                type="button"
                disabled={busy}
                onClick={handleRefresh}
                className="mt-3 text-xs font-semibold text-[#C3B091] underline disabled:opacity-50"
              >
                Load Latest Configuration
              </button>
            )}
          </div>

          {!learning.hasConflict && (
            <button
              type="button"
              aria-label="Dismiss error"
              onClick={
                learning.clearMessages
              }
              className="text-red-400"
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}

      {/* =================================
          SUCCESS MESSAGE
      ================================= */}

      {learning.successMessage && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-[#829B72]/30 bg-[#35402D]/40 p-4"
        >
          <CheckCircle2
            size={19}
            className="shrink-0 text-[#829B72]"
          />

          <p className="flex-1 text-sm text-[#C3B091]">
            {learning.successMessage}
          </p>

          <button
            type="button"
            aria-label="Dismiss success message"
            onClick={
              learning.clearMessages
            }
            className="text-[#9CA394]"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* =================================
          CONFIGURATION OVERVIEW
      ================================= */}

      <LearningOverview
        preview={learning.preview}
      />

      {/* =================================
          COMPLETION & READING SETTINGS
      ================================= */}

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <LessonCompletionForm
          completion={
            configuration.completion
          }
          errors={learning.errors}
          disabled={busy}
          onChange={
            learning.updateCompletion
          }
        />

        <ReadingProgressForm
          reading={
            configuration.reading
          }
          errors={learning.errors}
          disabled={busy}
          onChange={
            learning.updateReading
          }
        />
      </div>

      {/* =================================
          REVISION POLICY
      ================================= */}

      <div>
        <RevisionSettingsForm
          revision={
            configuration.revision
          }
          errors={learning.errors}
          disabled={busy}
          onChange={
            learning.updateRevision
          }
          onUpdateInterval={
            learning.updateRevisionInterval
          }
          onAddInterval={
            learning.addRevisionInterval
          }
          onRemoveInterval={
            learning.removeRevisionInterval
          }
        />
      </div>

      {/* =================================
          VALIDATION SUMMARY
      ================================= */}

      {unsupportedPolicy && (
        <p role="alert" className="rounded-lg border border-amber-500/30 p-3 text-sm text-amber-400">
          Select Manual Completion before saving. Criteria-based enforcement is not available yet.
        </p>
      )}

      {validationEntries.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/25 bg-red-500/5 p-4"
        >
          <div className="flex items-center gap-2">
            <AlertCircle
              size={18}
              className="text-red-400"
            />

            <h3 className="text-sm font-semibold text-red-400">
              Configuration Validation
            </h3>
          </div>

          <ul className="mt-3 space-y-2">
            {validationEntries.map(
              ([field, message]) => (
                <li
                  key={field}
                  className="flex items-start gap-2 text-xs leading-relaxed text-red-300/80"
                >
                  <span>•</span>

                  <span>
                    {message}
                  </span>
                </li>
              )
            )}
          </ul>
        </div>
      )}

      {/* =================================
          CONFIGURATION METADATA
      ================================= */}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#35402D] bg-[#20271E] px-4 py-3">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-[#9CA394]">
            <Database
              size={14}
              className="text-[#829B72]"
            />

            Version{" "}

            <span className="font-medium text-[#C3B091]">
              {learning.settings.version}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#9CA394]">
            <Clock3 size={14} />

            Last updated: {lastUpdated}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#829B72]">
          <ShieldCheck size={15} />

          Admin-controlled configuration
        </div>
      </div>

      {/* =================================
          STICKY SAVE BAR
      ================================= */}

      <LearningSaveBar
        isDirty={learning.isDirty}
        isValid={learning.isValid && !unsupportedPolicy}
        canSave={canSave}
        saving={learning.saving}
        refreshing={learning.refreshing}
        hasConflict={
          learning.hasConflict
        }
        onSave={() =>
          setConfirmation("save")
        }
        onReset={() =>
          setConfirmation("reset")
        }
      />

      {/* =================================
          ACTION CONFIRMATION
      ================================= */}

      <SettingsConfirmationDialog
        open={
          confirmation !== null &&
          blocker.state !== "blocked"
        }
        title={
          confirmationDetails.title
        }
        description={
          confirmationDetails.description
        }
        confirmLabel={
          confirmationDetails.confirmLabel
        }
        destructive={
          confirmationDetails.destructive
        }
        loading={learning.saving}
        confirmDisabled={
          busy ||
          (
            confirmation === "save" &&
            !canSave
          )
        }
        onConfirm={handleConfirm}
        onCancel={() =>
          setConfirmation(null)
        }
      />

      {/* =================================
          NAVIGATION CONFIRMATION
      ================================= */}

      <SettingsConfirmationDialog
        open={
          blocker.state === "blocked"
        }
        title={
          learning.saving ||
          learning.refreshing
            ? "Request in Progress"
            : "Leave Learning Settings?"
        }
        description={
          learning.saving ||
          learning.refreshing
            ? "Wait for the current request to finish before leaving this page."
            : "You have unsaved learning configuration changes. Leaving this page will discard them."
        }
        confirmLabel="Leave Page"
        cancelLabel="Stay on Page"
        destructive
        confirmDisabled={
          learning.saving ||
          learning.refreshing
        }
        onConfirm={handleLeave}
        onCancel={handleStay}
      />
    </motion.div>
  );
}
