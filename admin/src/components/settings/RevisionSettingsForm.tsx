
import {
  RefreshCw,
  Plus,
  Trash2,
  CalendarDays,
  RotateCcw,
} from "lucide-react";

import {
  LearningSection,
  LearningToggle,
  LearningNumberField,
  LearningDivider,
} from "./LearningFormControls";

import type {
  RevisionSettings,
  LearningValidationErrors,
} from "../../types/learningSettings";

import {
  LEARNING_LIMITS,
} from "../../utils/learningSettingsValidation";

interface Props {
  revision: RevisionSettings;

  errors: LearningValidationErrors;

  disabled?: boolean;

  onChange: (
    changes: Partial<RevisionSettings>
  ) => void;

  onUpdateInterval: (
    index: number,
    value: number
  ) => void;

  onAddInterval: () => void;

  onRemoveInterval: (
    index: number
  ) => void;
}

export default function RevisionSettingsForm({
  revision,
  errors,
  disabled = false,
  onChange,
  onUpdateInterval,
  onAddInterval,
  onRemoveInterval,
}: Props) {
  const lastInterval =
    revision.intervals[
      revision.intervals.length - 1
    ] ?? 0;

  const canAdd =
    !disabled &&
    revision.intervals.length <
      LEARNING_LIMITS.maxRevisionStages &&
    Number.isInteger(lastInterval) &&
    lastInterval >= 0 &&
    lastInterval <
      LEARNING_LIMITS.maxRevisionInterval;

  return (
    <LearningSection
      title="Revision Configuration"
      description="Configure spaced repetition and personal revision schedules."
      icon={RefreshCw}
    >
      <LearningToggle
        label="Enable Automatic Revision"
        description="Generate future revision schedules after lesson completion."
        checked={revision.enabled}
        disabled={disabled}
        error={
          errors["revision.enabled"]
        }
        onChange={(value) =>
          onChange({
            enabled: value,
          })
        }
      />

      {!revision.enabled && (
        <div className="rounded-lg border border-[#35402D] bg-[#161B15] p-3 text-xs text-[#9CA394]">
          Automatic revision is disabled.
          The configuration below is
          retained for future activation.
        </div>
      )}

      <LearningDivider />

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[#F5F1E7]">
              Revision Intervals
            </h3>

            <p className="mt-1 text-xs text-[#9CA394]">
              Days after initial lesson
              completion.
            </p>
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              onChange({
                intervals: [
                  1, 3, 7, 14, 30,
                ],
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#35402D] px-3 py-2 text-xs text-[#C3B091] transition hover:bg-[#35402D] disabled:opacity-50"
          >
            <RotateCcw size={13} />

            Default Cycle
          </button>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          {revision.intervals.map(
            (days, index) => (
              <div
                key={index}
                className="flex min-w-12 flex-col items-center rounded-lg border border-[#35402D] bg-[#161B15] px-3 py-2"
              >
                <span className="text-[10px] uppercase text-[#9CA394]">
                  Stage {index + 1}
                </span>

                <span className="mt-1 text-lg font-semibold text-[#C3B091]">
                  {Number.isFinite(days)
                    ? days
                    : "—"}
                </span>

                <span className="text-[10px] text-[#9CA394]">
                  Days
                </span>
              </div>
            )
          )}
        </div>

        <div className="space-y-2">
          {revision.intervals.map(
            (days, index) => {
              const error =
                errors[
                  `revision.intervals.${index}`
                ];

              return (
                <div
                  key={index}
                  className="rounded-lg border border-[#35402D] bg-[#161B15]/60 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#35402D]">
                      <CalendarDays
                        size={17}
                        className="text-[#C3B091]"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor={`revision-stage-${index}`}
                        className="text-sm font-medium text-[#F5F1E7]"
                      >
                        Revision {index + 1}
                      </label>

                      <p className="text-[11px] text-[#9CA394]">
                        Interval in days
                      </p>
                    </div>

                    <input
                      id={`revision-stage-${index}`}
                      type="number"
                      min={
                        LEARNING_LIMITS.minRevisionInterval
                      }
                      max={
                        LEARNING_LIMITS.maxRevisionInterval
                      }
                      step={1}
                      value={
                        Number.isFinite(days)
                          ? days
                          : ""
                      }
                      disabled={disabled}
                      aria-invalid={
                        Boolean(error)
                      }
                      aria-describedby={
                        error
                          ? `revision-error-${index}`
                          : undefined
                      }
                      onChange={(event) =>
                        onUpdateInterval(
                          index,
                          event.target
                            .valueAsNumber
                        )
                      }
                      className={`
                        w-20 rounded-lg border
                        bg-[#161B15] px-2 py-2
                        text-sm text-[#F5F1E7]
                        outline-none
                        focus:border-[#C3B091]
                        disabled:opacity-50
                        ${
                          error
                            ? "border-red-500/60"
                            : "border-[#35402D]"
                        }
                      `}
                    />

                    <button
                      type="button"
                      aria-label={`Remove revision stage ${index + 1}`}
                      disabled={
                        disabled ||
                        revision.intervals
                          .length <=
                          LEARNING_LIMITS
                            .minRevisionStages
                      }
                      onClick={() =>
                        onRemoveInterval(
                          index
                        )
                      }
                      className="rounded-lg p-2 text-[#9CA394] transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {error && (
                    <p
                      id={`revision-error-${index}`}
                      className="mt-2 text-xs text-red-400"
                    >
                      {error}
                    </p>
                  )}
                </div>
              );
            }
          )}
        </div>

        {errors["revision.intervals"] && (
          <p className="mt-2 text-xs text-red-400">
            {errors["revision.intervals"]}
          </p>
        )}

        <button
          type="button"
          disabled={!canAdd}
          onClick={onAddInterval}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#829B72]/50 py-3 text-sm font-medium text-[#C3B091] transition hover:bg-[#35402D]/40 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={16} />

          Add Revision Stage
        </button>

        <p className="mt-2 text-xs text-[#9CA394]">
          {revision.intervals.length} of{" "}
          {LEARNING_LIMITS.maxRevisionStages}{" "}
          stages configured.
        </p>
      </div>

      <LearningDivider />

      <LearningNumberField
        label="Daily Revision Limit"
        value={revision.dailyRevisionLimit}
        min={
          LEARNING_LIMITS.minDailyRevisionLimit
        }
        max={
          LEARNING_LIMITS.maxDailyRevisionLimit
        }
        unit="lessons"
        disabled={disabled}
        description="Maximum scheduled revision lessons per student per day."
        error={
          errors[
            "revision.dailyRevisionLimit"
          ]
        }
        onChange={(value) =>
          onChange({
            dailyRevisionLimit: value,
          })
        }
      />

      <LearningDivider />

      <LearningToggle
        label="Prioritize Overdue Revisions"
        description="Show overdue revision tasks before upcoming tasks."
        checked={
          revision.prioritizeOverdue
        }
        disabled={disabled}
        error={
          errors[
            "revision.prioritizeOverdue"
          ]
        }
        onChange={(value) =>
          onChange({
            prioritizeOverdue: value,
          })
        }
      />
    </LearningSection>
  );
}
