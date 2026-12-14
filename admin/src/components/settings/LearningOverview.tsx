
import {
  CheckCircle2,
  Save,
  RefreshCw,
} from "lucide-react";

import type {
  LearningSettingsPreview,
} from "../../types/learningSettings";

interface Props {
  preview: LearningSettingsPreview | null;
}

export default function LearningOverview({
  preview,
}: Props) {
  const cards = [
    {
      label: "Completion Mode",
      value: preview?.completionMode ?? "—",
      description: preview?.criteriaEnabled
        ? "Configured criteria — enforcement pending"
        : "Student-controlled completion",
      icon: CheckCircle2,
    },

    {
      label: "Progress Auto-save",
      value: preview
        ? preview.autoSaveEnabled
          ? `${preview.autoSaveIntervalSeconds}s`
          : "Disabled"
        : "—",
      description: "Configured progress interval",
      icon: Save,
    },

    {
      label: "Revision Stages",
      value: preview
        ? preview.revisionEnabled
          ? String(
              preview.totalRevisionStages
            ).padStart(2, "0")
          : "Disabled"
        : "—",
      description: "Spaced repetition policy",
      icon: RefreshCw,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.label}
            className="min-w-0 rounded-xl border border-[#35402D] bg-[#20271E] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-[#9CA394]">
                {card.label}
              </p>

              <Icon
                size={17}
                className="shrink-0 text-[#829B72]"
              />
            </div>

            <h3 className="mt-3 break-words text-xl font-semibold text-[#F5F1E7]">
              {card.value}
            </h3>

            <p className="mt-1 text-[11px] leading-relaxed text-[#9CA394]">
              {preview
                ? card.description
                : "Configuration incomplete"}
            </p>
          </div>
        );
      })}
    </div>
  );
}
