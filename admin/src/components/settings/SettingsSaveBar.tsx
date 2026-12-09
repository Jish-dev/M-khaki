
import {
  Save,
  RotateCcw,
  LoaderCircle,
  CheckCircle2,
  CircleAlert,
  RefreshCw,
} from "lucide-react";

interface SettingsSaveBarProps {
  isDirty: boolean;

  saving: boolean;

  busy: boolean;

  canSave: boolean;

  conflict: boolean;

  onReset: () => void;

  onRefresh: () => void;
}

export default function SettingsSaveBar({
  isDirty,
  saving,
  busy,
  canSave,
  conflict,
  onReset,
  onRefresh,
}: SettingsSaveBarProps) {
  return (
    <div
      className="
        sticky bottom-3 z-10
        flex flex-wrap items-center
        justify-between gap-4
        rounded-2xl border
        border-white/10
        bg-[#20271E]/95
        p-4 shadow-xl
        backdrop-blur-xl
      "
    >
      <div
        role="status"
        className="flex items-center gap-2"
      >
        {saving ? (
          <>
            <LoaderCircle
              size={17}
              className="animate-spin text-[#C3B091]"
            />

            <span className="text-xs text-[#C3B091]">
              Saving settings...
            </span>
          </>
        ) : conflict ? (
          <>
            <CircleAlert
              size={17}
              className="text-amber-400"
            />

            <span className="text-xs text-amber-400">
              Reload required
            </span>
          </>
        ) : isDirty ? (
          <>
            <span className="h-2 w-2 rounded-full bg-amber-400" />

            <span className="text-xs text-amber-400">
              Unsaved changes
            </span>
          </>
        ) : (
          <>
            <CheckCircle2
              size={17}
              className="text-[#829B72]"
            />

            <span className="text-xs text-[#9CA394]">
              All changes saved
            </span>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {conflict ? (
          <button
            type="button"
            disabled={busy}
            onClick={onRefresh}
            className="
              flex items-center gap-2
              rounded-xl border
              border-amber-400/20
              bg-amber-400/10
              px-4 py-2.5
              text-xs font-medium
              text-amber-400
              hover:bg-amber-400/15
              disabled:opacity-40
            "
          >
            <RefreshCw size={14} />

            Reload Settings
          </button>
        ) : (
          <button
            type="button"
            onClick={onReset}
            disabled={!isDirty || busy}
            className="
              flex items-center gap-2
              rounded-xl border
              border-white/10
              px-4 py-2.5
              text-xs font-medium
              text-[#9CA394]
              transition-colors
              hover:bg-white/5
              hover:text-[#F5F1E7]
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            <RotateCcw size={14} />

            Reset Changes
          </button>
        )}

        <button
          type="submit"
          disabled={!canSave}
          className="
            flex items-center gap-2
            rounded-xl bg-[#C3B091]
            px-5 py-2.5
            text-xs font-semibold
            text-[#161B15]
            transition-colors
            hover:bg-[#D4C3A8]
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          {saving ? (
            <LoaderCircle
              size={15}
              className="animate-spin"
            />
          ) : (
            <Save size={15} />
          )}

          {saving
            ? "Saving..."
            : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
