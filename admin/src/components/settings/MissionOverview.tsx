
import {
  CalendarDays,
  Clock3,
  BookOpen,
  Layers3,
  Target,
} from "lucide-react";

import type {
  MissionSettingsPreview,
} from "../../types/missionSettings";

import {
  formatStudyDuration,
} from "../../utils/missionSettingsValidation";

interface MissionOverviewProps {
  preview: MissionSettingsPreview | null;
}

export default function MissionOverview({
  preview,
}: MissionOverviewProps) {
  const stats = [
    {
      label: "Mission Duration",
      value: preview
        ? `${preview.totalDays} Days`
        : "—",
      icon: CalendarDays,
    },
    {
      label: "Daily Study Target",
      value: preview
        ? formatStudyDuration(
            preview.dailyMinutes
          )
        : "—",
      icon: Clock3,
    },
    {
      label: "Total Study Hours",
      value: preview
        ? `${preview.totalStudyHours}h`
        : "—",
      icon: BookOpen,
    },
    {
      label: "Mission Phases",
      value: preview
        ? String(preview.totalPhases)
        : "—",
      icon: Layers3,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-[#35402D] bg-[#20271E] p-4"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#C3B091]/10">
                <Icon
                  size={18}
                  className="text-[#C3B091]"
                />
              </div>

              <p className="text-xs text-[#9CA394]">
                {stat.label}
              </p>

              <h3 className="mt-1 text-2xl font-semibold text-[#F5F1E7]">
                {stat.value}
              </h3>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-[#35402D] bg-[#20271E] px-4 py-3">
        <Target
          size={19}
          className="shrink-0 text-[#C3B091]"
        />

        <div>
          <p className="text-xs text-[#9CA394]">
            Examination Objective
          </p>

          <p className="text-sm font-semibold text-[#F5F1E7]">
            {preview?.examLabel ??
              "Complete the configuration"}
          </p>
        </div>
      </div>
    </div>
  );
}
