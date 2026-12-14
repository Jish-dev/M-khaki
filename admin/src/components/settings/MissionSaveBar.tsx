
import {
  Save,
  RotateCcw,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface MissionSaveBarProps {
  isDirty: boolean;

  isValid: boolean;

  canSave: boolean;

  saving: boolean;

  refreshing: boolean;

  hasConflict: boolean;

  onSave: () => void;

  onReset: () => void;
}

export default function MissionSaveBar({
  isDirty,
  isValid,
  canSave,
  saving,
  refreshing,
  hasConflict,
  onSave,
  onReset,
}: MissionSaveBarProps) {
  const status = hasConflict
    ? "Reload the latest configuration"
    : saving
      ? "Saving configuration..."
      : !isValid
        ? "Correct configuration errors"
        : isDirty
          ? "You have unsaved changes"
          : "All changes saved";

  const hasWarning =
    isDirty ||
    !isValid ||
    hasConflict;

  return (
    <div className="sticky bottom-3 z-20 rounded-xl border border-[#35402D] bg-[#20271E] p-3 shadow-xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="status"
          className="flex items-center gap-2"
        >
          {saving ? (
            <LoaderCircle
              size={18}
              className="animate-spin text-[#C3B091]"
            />
          ) : hasWarning ? (
            <AlertCircle
              size={18}
              className="text-amber-400"
            />
          ) : (
            <CheckCircle2
              size={18}
              className="text-[#829B72]"
            />
          )}

          <p className="text-xs text-[#9CA394]">
            {status}
          </p>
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
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#35402D] px-4 py-2.5 text-sm text-[#F5F1E7] transition hover:border-[#C3B091] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
          >
            <RotateCcw size={15} />

            Reset
          </button>

          <button
            type="button"
            disabled={!canSave}
            onClick={onSave}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#C3B091] px-4 py-2.5 text-sm font-semibold text-[#161B15] transition hover:bg-[#D4C4AA] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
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
              : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
