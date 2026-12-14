
import {
  Clock3,
  BookOpen,
  Globe2,
  Languages,
} from "lucide-react";

import {
  formatStudyDuration,
  MISSION_LIMITS,
} from "../../utils/missionSettingsValidation";

import type {
  MissionStudySettings,
  MissionValidationErrors,
} from "../../types/missionSettings";

interface MissionStudyFormProps {
  study: MissionStudySettings;

  totalDays: number;

  errors: MissionValidationErrors;

  disabled: boolean;

  onChange: (
    updates: Partial<MissionStudySettings>
  ) => void;
}

const STUDY_OPTIONS = Array.from(
  {
    length:
      (MISSION_LIMITS.maxDailyMinutes -
        MISSION_LIMITS.minDailyMinutes) /
        MISSION_LIMITS.minuteInterval +
      1,
  },
  (_, index) =>
    MISSION_LIMITS.minDailyMinutes +
    index * MISSION_LIMITS.minuteInterval
);

const QUICK_TARGETS = [
  120,
  180,
  240,
  300,
  360,
];

export default function MissionStudyForm({
  study,
  totalDays,
  errors,
  disabled,
  onChange,
}: MissionStudyFormProps) {
  const totalHours =
    (study.dailyMinutes * totalDays) / 60;

  return (
    <section className="rounded-xl border border-[#35402D] bg-[#20271E] p-5">
      <div className="mb-5 flex items-start gap-3">
        <Clock3
          size={20}
          className="mt-0.5 text-[#C3B091]"
        />

        <div>
          <h2 className="text-base font-semibold text-[#F5F1E7]">
            Study Configuration
          </h2>

          <p className="mt-1 text-xs text-[#9CA394]">
            Configure daily learning commitment.
          </p>
        </div>
      </div>

      <label
        htmlFor="daily-study-target"
        className="mb-2 block text-sm font-medium text-[#F5F1E7]"
      >
        Daily Study Target
      </label>

      <div className="mb-3 grid grid-cols-5 gap-2">
        {QUICK_TARGETS.map((minutes) => {
          const selected =
            study.dailyMinutes === minutes;

          return (
            <button
              key={minutes}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() =>
                onChange({
                  dailyMinutes: minutes,
                })
              }
              className={`rounded-lg border py-2.5 text-sm font-medium transition disabled:opacity-50 ${
                selected
                  ? "border-[#C3B091] bg-[#C3B091] text-[#161B15]"
                  : "border-[#35402D] bg-[#161B15] text-[#9CA394] hover:border-[#C3B091]"
              }`}
            >
              {minutes / 60}h
            </button>
          );
        })}
      </div>

      <select
        id="daily-study-target"
        value={study.dailyMinutes}
        disabled={disabled}
        onChange={(event) =>
          onChange({
            dailyMinutes: Number(
              event.target.value
            ),
          })
        }
        className="w-full rounded-lg border border-[#35402D] bg-[#161B15] px-3 py-2.5 text-sm text-[#F5F1E7] outline-none focus:border-[#C3B091] disabled:opacity-60"
      >
        {STUDY_OPTIONS.map((minutes) => (
          <option
            key={minutes}
            value={minutes}
          >
            {formatStudyDuration(minutes)}
            {" per day"}
          </option>
        ))}
      </select>

      {errors["study.dailyMinutes"] && (
        <p className="mt-2 text-xs text-red-400">
          {errors["study.dailyMinutes"]}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between rounded-lg border border-[#35402D] bg-[#161B15] p-4">
        <div className="flex items-center gap-3">
          <BookOpen
            size={20}
            className="text-[#C3B091]"
          />

          <div>
            <p className="text-sm text-[#F5F1E7]">
              Total Study Hours
            </p>

            <p className="text-xs text-[#9CA394]">
              Across {totalDays} days
            </p>
          </div>
        </div>

        <p className="text-xl font-semibold text-[#C3B091]">
          {Number.isFinite(totalHours)
            ? Number(totalHours.toFixed(2))
            : "—"}
          h
        </p>
      </div>

      <div className="mt-5 grid gap-3 border-t border-[#35402D] pt-4 sm:grid-cols-2">
        <div className="flex items-center gap-3">
          <Languages
            size={18}
            className="text-[#9CA394]"
          />

          <div>
            <p className="text-xs text-[#9CA394]">
              Learning Language
            </p>

            <p className="text-sm text-[#F5F1E7]">
              Malayalam
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Globe2
            size={18}
            className="text-[#9CA394]"
          />

          <div>
            <p className="text-xs text-[#9CA394]">
              Mission Timezone
            </p>

            <p className="text-sm text-[#F5F1E7]">
              Asia/Kolkata
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
