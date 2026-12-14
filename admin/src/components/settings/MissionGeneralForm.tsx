
import {
  Settings2,
  LockKeyhole,
} from "lucide-react";

import type {
  MissionGeneralSettings,
  MissionValidationErrors,
} from "../../types/missionSettings";

interface MissionGeneralFormProps {
  general: MissionGeneralSettings;

  endDate: string | null;

  errors: MissionValidationErrors;

  disabled: boolean;

  onChange: (
    updates: Partial<MissionGeneralSettings>
  ) => void;
}

const inputClass =
  "w-full rounded-lg border border-[#35402D] bg-[#161B15] px-3 py-2.5 text-sm text-[#F5F1E7] outline-none transition focus:border-[#C3B091] disabled:opacity-60";

export default function MissionGeneralForm({
  general,
  endDate,
  errors,
  disabled,
  onChange,
}: MissionGeneralFormProps) {
  return (
    <section className="rounded-xl border border-[#35402D] bg-[#20271E] p-5">
      <div className="mb-5 flex items-start gap-3">
        <Settings2
          size={20}
          className="mt-0.5 text-[#C3B091]"
        />

        <div>
          <h2 className="text-base font-semibold text-[#F5F1E7]">
            General Configuration
          </h2>

          <p className="mt-1 text-xs text-[#9CA394]">
            Define the mission identity and calendar.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <label
            htmlFor="mission-name"
            className="mb-2 block text-sm font-medium text-[#F5F1E7]"
          >
            Mission Name
          </label>

          <input
            id="mission-name"
            type="text"
            value={general.missionName}
            maxLength={100}
            disabled={disabled}
            onChange={(event) =>
              onChange({
                missionName:
                  event.target.value,
              })
            }
            className={inputClass}
            placeholder="MISSION 150"
          />

          {errors["general.missionName"] && (
            <p className="mt-1.5 text-xs text-red-400">
              {errors["general.missionName"]}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="mission-start-date"
              className="mb-2 block text-sm font-medium text-[#F5F1E7]"
            >
              Start Date
            </label>

            <input
              id="mission-start-date"
              type="date"
              value={general.startDate}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  startDate:
                    event.target.value,
                })
              }
              className={`${inputClass} [color-scheme:dark]`}
            />

            {errors["general.startDate"] && (
              <p className="mt-1.5 text-xs text-red-400">
                {errors["general.startDate"]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="mission-end-date"
              className="mb-2 block text-sm font-medium text-[#F5F1E7]"
            >
              End Date
            </label>

            <input
              id="mission-end-date"
              type="date"
              value={endDate ?? ""}
              readOnly
              className={`${inputClass} cursor-default opacity-70 [color-scheme:dark]`}
            />

            <p className="mt-1.5 text-xs text-[#9CA394]">
              Automatically calculated.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-[#35402D] bg-[#161B15] p-3">
          <div>
            <p className="text-sm font-medium text-[#F5F1E7]">
              Mission Duration
            </p>

            <p className="mt-1 text-xs text-[#9CA394]">
              Fixed duration for Mission 150.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-[#C3B091]">
            <LockKeyhole size={14} />

            {general.totalDays} Days
          </div>
        </div>

        {errors["general.totalDays"] && (
          <p className="text-xs text-red-400">
            {errors["general.totalDays"]}
          </p>
        )}
      </div>
    </section>
  );
}
