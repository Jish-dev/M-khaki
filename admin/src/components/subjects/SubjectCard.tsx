import {
  Pencil,
  BookOpen,
  FileCheck2,
  Clock3,
  Layers3,
  ToggleLeft,
  ToggleRight,
  LoaderCircle,
} from "lucide-react";

import { motion } from "motion/react";

import {
  getSubjectIcon,
  getSubjectColor,
  PRIORITY_CONFIG,
} from "../../config/subjectConfig";

import type {
  AdminSubject,
} from "../../types/subject";

interface SubjectCardProps {
  subject: AdminSubject;
  updating: boolean;
  disabled: boolean;

  onEdit: (
    subject: AdminSubject
  ) => void;

  onToggleStatus: (
    subject: AdminSubject
  ) => void;
}

export default function SubjectCard({
  subject,
  updating,
  disabled,
  onEdit,
  onToggleStatus,
}: SubjectCardProps) {
  const Icon =
    getSubjectIcon(subject.icon);

  const color =
    getSubjectColor(subject.color);

  const priority =
    PRIORITY_CONFIG[subject.priority] ??
    PRIORITY_CONFIG.medium;

  const percentage =
    subject.totalTopics > 0
      ? Math.min(
          100,
          Math.round(
            (
              subject.publishedTopics /
              subject.totalTopics
            ) * 100
          )
        )
      : 0;

  return (
    <motion.article
      layout
      initial={{
        opacity: 0,
        y: 10,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      className={`
        admin-panel
        overflow-hidden
        flex flex-col
        transition-colors
        hover:border-khaki/30
        ${
          !subject.isActive
            ? "opacity-75"
            : ""
        }
      `}
    >

      {/* COLOR ACCENT */}

      <div
        className="h-1"
        style={{
          backgroundColor: color,
        }}
      />

      <div className="p-5 flex-1">

        {/* ICON AND STATUS */}

        <div className="flex items-start justify-between gap-3">

          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              color,
              backgroundColor: `${color}18`,
              border: `1px solid ${color}25`,
            }}
          >
            <Icon
              size={27}
              strokeWidth={1.7}
            />
          </div>

          <div className="flex flex-col items-end gap-2">

            <span
              className={`
                inline-flex items-center gap-1.5
                rounded-full px-2.5 py-1
                text-[10px] font-semibold
                ${
                  subject.isActive
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-white/5 text-muted"
                }
              `}
            >
              <span
                className={`
                  w-1.5 h-1.5 rounded-full
                  ${
                    subject.isActive
                      ? "bg-emerald-400"
                      : "bg-muted"
                  }
                `}
              />

              {subject.isActive
                ? "Active"
                : "Inactive"}

            </span>

            <span
              className={`
                text-[10px] border
                px-2 py-0.5 rounded-md
                ${priority.className}
              `}
            >
              {priority.label} Priority
            </span>

          </div>

        </div>

        {/* SUBJECT NAME */}

        <div className="mt-5">

          <h3 className="font-heading text-2xl font-bold wrap-break-word">
            {subject.name}
          </h3>

          <p className="font-malayalam text-sm text-muted mt-1 wrap-break-word">
            {subject.nameMl}
          </p>

          <p className="text-[11px] text-khaki/60 mt-2">
            /{subject.slug}
          </p>

        </div>

        {/* DESCRIPTION */}

        <p className="text-xs text-muted leading-relaxed mt-4 min-h-9 line-clamp-2">

          {subject.description ||
            "No description added."}

        </p>

        {/* TOPIC STATISTICS */}

        <div className="grid grid-cols-2 gap-2 mt-5">

          <div className="bg-olive/70 rounded-xl p-3">

            <BookOpen
              size={15}
              className="text-khaki"
            />

            <p className="font-heading text-2xl font-bold mt-1">
              {subject.totalTopics}
            </p>

            <p className="text-[10px] text-muted">
              Total Topics
            </p>

          </div>

          <div className="bg-olive/70 rounded-xl p-3">

            <FileCheck2
              size={15}
              className="text-emerald-400"
            />

            <p className="font-heading text-2xl font-bold mt-1">
              {subject.publishedTopics}
            </p>

            <p className="text-[10px] text-muted">
              Published
            </p>

          </div>

          <div className="bg-olive/70 rounded-xl p-3">

            <Layers3
              size={15}
              className="text-blue-300"
            />

            <p className="font-heading text-2xl font-bold mt-1">
              {subject.draftTopics}
            </p>

            <p className="text-[10px] text-muted">
              Draft Topics
            </p>

          </div>

          <div className="bg-olive/70 rounded-xl p-3">

            <Clock3
              size={15}
              className="text-amber-300"
            />

            <p className="font-heading text-2xl font-bold mt-1">
              {subject.pendingTopics}
            </p>

            <p className="text-[10px] text-muted">
              Pending Review
            </p>

          </div>

        </div>

        {/* PUBLISHING PROGRESS */}

        <div className="mt-5">

          <div className="flex items-center justify-between gap-2">

            <span className="text-xs text-muted">
              Publishing Progress
            </span>

            <span
              className="text-xs font-semibold"
              style={{ color }}
            >
              {percentage}%
            </span>

          </div>

          <div
            role="progressbar"
            aria-label={`${subject.name} publishing progress`}
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 rounded-full bg-olive mt-2 overflow-hidden"
          >

            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${percentage}%`,
              }}
              className="h-full rounded-full"
              style={{
                backgroundColor: color,
              }}
            />

          </div>

        </div>

      </div>

      {/* FOOTER ACTIONS */}

      <div className="px-5 py-4 border-t border-military flex items-center justify-between gap-2">

        <button
          type="button"
          disabled={disabled}
          onClick={() => onEdit(subject)}
          className="flex items-center gap-2 text-xs font-medium text-khaki hover:text-cream"
        >
          <Pencil size={15} />

          Edit Subject

        </button>

        <button
          type="button"
          role="switch"
          aria-checked={subject.isActive}
          aria-label={`${subject.name} active status`}
          disabled={disabled || updating}
          onClick={() =>
            onToggleStatus(subject)
          }
          className={`
            flex items-center gap-2
            text-xs
            ${
              subject.isActive
                ? "text-emerald-400"
                : "text-muted"
            }
          `}
        >

          {updating ? (
            <LoaderCircle
              size={23}
              className="animate-spin"
            />
          ) : subject.isActive ? (
            <ToggleRight size={29} />
          ) : (
            <ToggleLeft size={29} />
          )}

        </button>

      </div>

    </motion.article>
  );
}