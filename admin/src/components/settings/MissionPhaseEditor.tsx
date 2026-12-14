
import {
  useState,
} from "react";

import {
  Layers3,
  ChevronDown,
  CalendarDays,
  Clock3,
} from "lucide-react";

import type {
  MissionPhase,
  MissionPhasePreview,
  MissionValidationErrors,
} from "../../types/missionSettings";

interface MissionPhaseEditorProps {
  phases: MissionPhase[];

  phasePreviews: MissionPhasePreview[];

  totalDays: number;

  dailyMinutes: number;

  errors: MissionValidationErrors;

  disabled: boolean;

  onUpdatePhase: (
    phaseId: number,
    updates: Partial<
      Omit<MissionPhase, "id">
    >
  ) => void;

  onUpdateBoundary: (
    phaseId: number,
    endDay: number
  ) => void;
}

const PHASE_COLORS = [
  "#829B72",
  "#8DA8BC",
  "#C3B091",
  "#D4AD70",
  "#B8A77C",
];

const inputClass =
  "w-full rounded-lg border border-[#35402D] bg-[#161B15] px-3 py-2.5 text-sm text-[#F5F1E7] outline-none focus:border-[#C3B091] disabled:opacity-60";

export default function MissionPhaseEditor({
  phases,
  phasePreviews,
  totalDays,
  dailyMinutes,
  errors,
  disabled,
  onUpdatePhase,
  onUpdateBoundary,
}: MissionPhaseEditorProps) {
  const [
    expandedPhase,
    setExpandedPhase,
  ] = useState<number | null>(null);

  const allocatedDays =
    phases.reduce(
      (total, phase) =>
        total +
        phase.endDay -
        phase.startDay +
        1,
      0
    );

  return (
    <section className="rounded-xl border border-[#35402D] bg-[#20271E] p-5">
      <div className="mb-5 flex items-start gap-3">
        <Layers3
          size={20}
          className="mt-0.5 text-[#C3B091]"
        />

        <div className="flex-1">
          <h2 className="text-base font-semibold text-[#F5F1E7]">
            Mission Phases
          </h2>

          <p className="mt-1 text-xs text-[#9CA394]">
            Customize phase names and learning periods.
          </p>
        </div>

        <span className="text-xs font-medium text-[#C3B091]">
          {phases.length} Phases
        </span>
      </div>

      {/* Phase distribution */}

      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-[#9CA394]">
            Phase Distribution
          </span>

          <span className="text-[#C3B091]">
            {allocatedDays}/{totalDays} Days
          </span>
        </div>

        <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-[#161B15]">
          {phases.map((phase, index) => (
            <div
              key={phase.id}
              style={{
                width: `${
                  Math.max(
                    0,
                    phase.endDay -
                      phase.startDay +
                      1
                  ) /
                  totalDays *
                  100
                }%`,
                backgroundColor:
                  PHASE_COLORS[index] ??
                  "#C3B091",
              }}
            />
          ))}
        </div>
      </div>

      {/* Phase cards */}

      <div className="space-y-3">
        {phases.map((phase, index) => {
          const expanded =
            expandedPhase === phase.id;

          const duration =
            phase.endDay -
            phase.startDay +
            1;

          const nextPhase =
            phases[index + 1];

          const preview =
            phasePreviews.find(
              (item) =>
                item.id === phase.id
            );

          const color =
            PHASE_COLORS[index] ??
            "#C3B091";

          const prefix =
            `phases.${index}`;

          const phaseErrors =
            Object.entries(errors)
              .filter(([key]) =>
                key.startsWith(
                  `${prefix}.`
                )
              );

          return (
            <div
              key={phase.id}
              className="overflow-hidden rounded-lg border border-[#35402D] bg-[#161B15]"
            >
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`mission-phase-${phase.id}`}
                onClick={() =>
                  setExpandedPhase(
                    expanded
                      ? null
                      : phase.id
                  )
                }
                className="flex w-full items-center gap-3 p-3.5 text-left transition hover:bg-white/[0.02]"
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold"
                  style={{
                    color,
                    backgroundColor:
                      `${color}20`,
                  }}
                >
                  {String(
                    phase.id
                  ).padStart(2, "0")}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#F5F1E7]">
                    {phase.name ||
                      `Phase ${phase.id}`}
                  </p>

                  <p className="mt-1 text-xs text-[#9CA394]">
                    Day {phase.startDay}
                    {" – "}
                    {phase.endDay}
                  </p>

                  {phaseErrors.length > 0 && (
                    <p className="mt-1 text-xs text-red-400">
                      Configuration error
                    </p>
                  )}
                </div>

                <span className="shrink-0 text-xs text-[#C3B091]">
                  {duration} Days
                </span>

                <ChevronDown
                  size={17}
                  className={`shrink-0 text-[#9CA394] transition-transform ${
                    expanded
                      ? "rotate-180"
                      : ""
                  }`}
                />
              </button>

              {expanded && (
                <div
                  id={`mission-phase-${phase.id}`}
                  className="space-y-4 border-t border-[#35402D] p-4"
                >
                  <div className="grid gap-4 lg:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`phase-name-${phase.id}`}
                        className="mb-2 block text-xs font-medium text-[#9CA394]"
                      >
                        Phase Name
                      </label>

                      <input
                        id={`phase-name-${phase.id}`}
                        value={phase.name}
                        maxLength={100}
                        disabled={disabled}
                        onChange={(event) =>
                          onUpdatePhase(
                            phase.id,
                            {
                              name:
                                event.target.value,
                            }
                          )
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`phase-name-ml-${phase.id}`}
                        className="mb-2 block text-xs font-medium text-[#9CA394]"
                      >
                        Malayalam Name
                      </label>

                      <input
                        id={`phase-name-ml-${phase.id}`}
                        lang="ml"
                        value={phase.nameMl}
                        maxLength={200}
                        disabled={disabled}
                        onChange={(event) =>
                          onUpdatePhase(
                            phase.id,
                            {
                              nameMl:
                                event.target.value,
                            }
                          )
                        }
                        className={`${inputClass} font-['Noto_Sans_Malayalam',sans-serif]`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor={`phase-start-${phase.id}`}
                        className="mb-2 block text-xs text-[#9CA394]"
                      >
                        Start Day
                      </label>

                      <input
                        id={`phase-start-${phase.id}`}
                        type="number"
                        value={phase.startDay}
                        readOnly
                        className={`${inputClass} opacity-60`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`phase-end-${phase.id}`}
                        className="mb-2 block text-xs text-[#9CA394]"
                      >
                        End Day
                      </label>

                      <input
                        id={`phase-end-${phase.id}`}
                        type="number"
                        value={phase.endDay}
                        min={phase.startDay}
                        max={
                          nextPhase
                            ? nextPhase.endDay - 1
                            : totalDays
                        }
                        readOnly
                        className={`${inputClass} opacity-60`}
                      />
                    </div>
                  </div>

                  {nextPhase && (
                    <div>
                      <label
                        htmlFor={`phase-range-${phase.id}`}
                        className="mb-3 block text-xs text-[#9CA394]"
                      >
                        Adjust Phase Boundary
                      </label>

                      <input
                        id={`phase-range-${phase.id}`}
                        type="range"
                        min={phase.startDay}
                        max={nextPhase.endDay - 1}
                        step={1}
                        value={phase.endDay}
                        disabled={disabled}
                        onChange={(event) =>
                          onUpdateBoundary(
                            phase.id,
                            Number(
                              event.target.value
                            )
                          )
                        }
                        className="w-full cursor-pointer accent-[#C3B091] disabled:cursor-not-allowed"
                      />

                      <div className="mt-1 flex justify-between text-xs text-[#9CA394]">
                        <span>
                          Day {phase.startDay}
                        </span>

                        <span>
                          Day {nextPhase.endDay - 1}
                        </span>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-[#9CA394]">
                        Changing this boundary
                        automatically adjusts the
                        next phase.
                      </p>
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-lg bg-[#20271E] p-3">
                      <CalendarDays
                        size={18}
                        className="shrink-0 text-[#C3B091]"
                      />

                      <div>
                        <p className="text-xs text-[#9CA394]">
                          Calendar Period
                        </p>

                        <p className="mt-1 text-xs text-[#F5F1E7]">
                          {preview
                            ? `${preview.startDate} — ${preview.endDate}`
                            : "—"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-lg bg-[#20271E] p-3">
                      <Clock3
                        size={18}
                        className="text-[#C3B091]"
                      />

                      <div>
                        <p className="text-xs text-[#9CA394]">
                          Phase Study Hours
                        </p>

                        <p className="mt-1 text-sm font-medium text-[#F5F1E7]">
                          {Number(
                            (
                              duration *
                              dailyMinutes /
                              60
                            ).toFixed(2)
                          )}
                          h
                        </p>
                      </div>
                    </div>
                  </div>

                  {phaseErrors.map(
                    ([key, message]) => (
                      <p
                        key={key}
                        className="text-xs text-red-400"
                      >
                        {message}
                      </p>
                    )
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {errors.phases && (
        <p className="mt-3 text-xs text-red-400">
          {errors.phases}
        </p>
      )}
    </section>
  );
}
