
import {
  ListChecks,
  MousePointerClick,
  ShieldCheck,
  CheckCircle2,
  Info,
  LockKeyhole,
} from "lucide-react";

import {
  LearningSection,
  LearningToggle,
  LearningDivider,
} from "./LearningFormControls";

import type {
  LessonCompletionSettings,
  LearningValidationErrors,
} from "../../types/learningSettings";

interface Props {
  completion: LessonCompletionSettings;

  errors: LearningValidationErrors;

  disabled?: boolean;

  onChange: (
    changes: Partial<LessonCompletionSettings>
  ) => void;
}

export default function LessonCompletionForm({
  completion,
  errors,
  disabled = false,
  onChange,
}: Props) {
  const isManual =
    completion.mode === "manual";

  return (
    <LearningSection
      title="Lesson Completion"
      description="Manage global lesson completion policies."
      icon={ListChecks}
    >
      <div>
        <p className="mb-3 text-sm font-medium text-[#F5F1E7]">
          Completion Mode
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          {/* MANUAL COMPLETION */}

          <button
            type="button"
            disabled={disabled}
            aria-pressed={isManual}
            onClick={() =>
              onChange({
                mode: "manual",
                assessmentRequired: false,
              })
            }
            className={`
              rounded-xl border p-4
              text-left transition
              disabled:opacity-50
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#C3B091]
              ${
                isManual
                  ? "border-[#829B72] bg-[#35402D]/60"
                  : "border-[#35402D] bg-[#161B15]"
              }
            `}
          >
            <div className="flex items-center justify-between">
              <MousePointerClick
                size={20}
                className="text-[#C3B091]"
              />

              {isManual && (
                <CheckCircle2
                  size={16}
                  className="text-[#829B72]"
                />
              )}
            </div>

            <h3 className="mt-3 text-sm font-semibold text-[#F5F1E7]">
              Manual Completion
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-[#9CA394]">
              Students manually mark
              lessons as completed.
            </p>
          </button>

          {/* CRITERIA-BASED COMPLETION */}

          <button
            type="button"
            disabled
            aria-pressed={!isManual}
            className="cursor-not-allowed rounded-xl border border-[#35402D] bg-[#161B15] p-4 text-left opacity-60"
          >
            <div className="flex items-center justify-between">
              <ShieldCheck
                size={20}
                className="text-[#9CA394]"
              />

              <LockKeyhole
                size={15}
                className="text-[#9CA394]"
              />
            </div>

            <h3 className="mt-3 text-sm font-semibold text-[#F5F1E7]">
              Criteria-based
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-[#9CA394]">
              Available after student
              learning integration.
            </p>
          </button>
        </div>

        {!isManual && (
          <p className="mt-3 text-xs text-amber-400">
            Select Manual Completion before
            saving this configuration.
          </p>
        )}

        {errors["completion.mode"] && (
          <p className="mt-2 text-xs text-red-400">
            {errors["completion.mode"]}
          </p>
        )}

        {errors["completion.assessmentRequired"] && (
          <p className="mt-2 text-xs text-red-400">
            {errors["completion.assessmentRequired"]}
          </p>
        )}
      </div>

      <LearningDivider />

      <LearningToggle
        label="Allow Reopening Completed Lessons"
        description="Configure whether students can revisit completed learning content."
        checked={
          completion.allowReopenCompletedLessons
        }
        disabled={disabled}
        error={
          errors[
            "completion.allowReopenCompletedLessons"
          ]
        }
        onChange={(value) =>
          onChange({
            allowReopenCompletedLessons: value,
          })
        }
      />

      <div className="flex items-start gap-2 rounded-lg border border-[#35402D] bg-[#161B15]/60 p-3">
        <Info
          size={16}
          className="mt-0.5 shrink-0 text-[#C3B091]"
        />

        <p className="text-xs leading-relaxed text-[#9CA394]">
          Completion policies are stored globally.
          Additional restrictions and assessment
          requirements will be enforced after
          student learning integration.
          Existing completed lessons will not
          be reset.
        </p>
      </div>
    </LearningSection>
  );
}
