
import {
  Save,
  RotateCcw,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  CircleAlert,
} from "lucide-react";

interface Props {
  isDirty: boolean;

  isValid: boolean;

  canSave: boolean;

  saving: boolean;

  refreshing: boolean;

  hasConflict: boolean;

  onSave: () => void;

  onReset: () => void;
}

export default function LearningSaveBar({
  isDirty,
  isValid,
  canSave,
  saving,
  refreshing,
  hasConflict,
  onSave,
  onReset,
}: Props) {
  const status = hasConflict
    ? {
        icon: AlertCircle,

        title: "Refresh Required",

        description:
          "The latest configuration must be loaded.",

        color: "text-amber-400",
      }
    : saving
      ? {
          icon: LoaderCircle,

          title: "Saving Configuration",

          description:
            "Please wait for confirmation.",

          color: "text-[#C3B091]",
        }
      : refreshing
        ? {
            icon: LoaderCircle,

            title: "Refreshing Configuration",

            description:
              "Loading the latest settings.",

            color: "text-[#C3B091]",
          }
        : !isValid
          ? {
              icon: CircleAlert,

              title: "Validation Required",

              description:
                "Correct the configuration errors.",

              color: "text-red-400",
            }
          : isDirty
            ? {
                icon: AlertCircle,

                title: "Unsaved Changes",

                description:
                  "Save to update global configuration.",

                color: "text-[#C3B091]",
              }
            : {
                icon: CheckCircle2,

                title: "All Changes Saved",

                description:
                  "Configuration is up to date.",

                color: "text-[#829B72]",
              };

  const StatusIcon = status.icon;

  return (
    <div className="sticky bottom-3 z-20 rounded-xl border border-[#35402D] bg-[#20271E]/95 p-4 shadow-xl backdrop-blur-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="status"
          className="flex min-w-0 items-center gap-3"
        >
          <StatusIcon
            size={21}
            className={`
              shrink-0
              ${status.color}
              ${
                saving || refreshing
                  ? "animate-spin"
                  : ""
              }
            `}
          />

          <div>
            <p
              className={`
                text-sm font-semibold
                ${status.color}
              `}
            >
              {status.title}
            </p>

            <p className="mt-0.5 text-xs text-[#9CA394]">
              {status.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={
              !isDirty ||
              saving ||
              refreshing
            }
            onClick={onReset}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#35402D] px-4 py-2.5 text-sm font-medium text-[#F5F1E7] transition hover:bg-[#35402D] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
          >
            <RotateCcw size={15} />

            Reset
          </button>

          <button
            type="button"
            disabled={!canSave}
            onClick={onSave}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#C3B091] px-4 py-2.5 text-sm font-semibold text-[#161B15] transition hover:bg-[#D2C1A5] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
          >
            {saving ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <Save size={16} />
            )}

            {saving
              ? "Saving..."
              : "Save Configuration"}
          </button>
        </div>
      </div>
    </div>
  );
}
