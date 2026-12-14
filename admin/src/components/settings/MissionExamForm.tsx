
import {
  Target,
  Shield,
  ShieldCheck,
  CheckCircle2,
  Circle,
} from "lucide-react";

import type {
  MissionExamSettings,
  MissionExamType,
  MissionValidationErrors,
} from "../../types/missionSettings";

import {
  MISSION_LIMITS,
} from "../../utils/missionSettingsValidation";

interface MissionExamFormProps {
  exam: MissionExamSettings;

  errors: MissionValidationErrors;

  disabled: boolean;

  onChange: (
    updates: Partial<MissionExamSettings>
  ) => void;

  onToggleExam: (
    examType: MissionExamType
  ) => void;
}

const EXAMS = [
  {
    code: "CPO" as const,
    name: "Civil Police Officer",
    nameMl: "സിവിൽ പോലീസ് ഓഫീസർ",
    icon: ShieldCheck,
  },
  {
    code: "APB" as const,
    name: "Armed Police Battalion",
    nameMl: "ആംഡ് പോലീസ് ബറ്റാലിയൻ",
    icon: Shield,
  },
];

export default function MissionExamForm({
  exam,
  errors,
  disabled,
  onChange,
  onToggleExam,
}: MissionExamFormProps) {
  return (
    <section className="rounded-xl border border-[#35402D] bg-[#20271E] p-5">
      <div className="mb-5 flex items-start gap-3">
        <Target
          size={20}
          className="mt-0.5 text-[#C3B091]"
        />

        <div>
          <h2 className="text-base font-semibold text-[#F5F1E7]">
            Exam Configuration
          </h2>

          <p className="mt-1 text-xs text-[#9CA394]">
            Select the target examinations and preparation year.
          </p>
        </div>
      </div>

      <div className="mb-5">
        <label
          htmlFor="target-year"
          className="mb-2 block text-sm font-medium text-[#F5F1E7]"
        >
          Target Year
        </label>

        <input
          id="target-year"
          type="number"
          min={MISSION_LIMITS.minTargetYear}
          max={MISSION_LIMITS.maxTargetYear}
          step={1}
          value={
            Number.isNaN(exam.targetYear)
              ? ""
              : exam.targetYear
          }
          disabled={disabled}
          onChange={(event) =>
            onChange({
              targetYear:
                event.target.valueAsNumber,
            })
          }
          className="w-full rounded-lg border border-[#35402D] bg-[#161B15] px-3 py-2.5 text-sm text-[#F5F1E7] outline-none focus:border-[#C3B091] disabled:opacity-60"
        />

        {errors["exam.targetYear"] && (
          <p className="mt-2 text-xs text-red-400">
            {errors["exam.targetYear"]}
          </p>
        )}
      </div>

      <p className="mb-3 text-sm font-medium text-[#F5F1E7]">
        Target Examinations
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {EXAMS.map((item) => {
          const selected =
            exam.examTypes.includes(
              item.code
            );

          const Icon = item.icon;

          return (
            <button
              key={item.code}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() =>
                onToggleExam(item.code)
              }
              className={`rounded-xl border p-4 text-left transition disabled:opacity-60 ${
                selected
                  ? "border-[#C3B091]/70 bg-[#C3B091]/5"
                  : "border-[#35402D] bg-[#161B15] hover:border-[#C3B091]/50"
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <Icon
                  size={24}
                  className="text-[#C3B091]"
                />

                {selected ? (
                  <CheckCircle2
                    size={19}
                    className="text-[#C3B091]"
                  />
                ) : (
                  <Circle
                    size={19}
                    className="text-[#9CA394]"
                  />
                )}
              </div>

              <h3 className="text-lg font-semibold text-[#F5F1E7]">
                {item.code}
              </h3>

              <p className="mt-1 text-sm text-[#F5F1E7]">
                {item.name}
              </p>

              <p className="mt-2 text-xs leading-relaxed text-[#9CA394]">
                {item.nameMl}
              </p>
            </button>
          );
        })}
      </div>

      {errors["exam.examTypes"] && (
        <p className="mt-2 text-xs text-red-400">
          {errors["exam.examTypes"]}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between rounded-lg bg-[#161B15] p-3">
        <p className="text-xs text-[#9CA394]">
          Preparation Mode
        </p>

        <p className="text-sm font-medium text-[#C3B091]">
          {exam.examTypes.length === 2
            ? "Combined Preparation"
            : exam.examTypes.length === 1
              ? "Single Examination"
              : "Not Selected"}
        </p>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#9CA394]">
        The target year represents a preparation
        objective, not an official examination date.
      </p>
    </section>
  );
}
