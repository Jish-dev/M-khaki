import {
  Pencil,
  FilePenLine,
  Clock3,
  CircleCheck,
  CircleX,
  ShieldAlert,
  FileText,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  getSubjectIcon,
  getSubjectColor,
} from "../../config/subjectConfig";

import type {
  AdminTopic,
  Difficulty,
  VerificationStatus,
} from "../../types/topic";

interface TopicTableProps {
  topics: AdminTopic[];
  disabled: boolean;
  onEdit: (topic: AdminTopic) => void;
}

const DIFFICULTY_CONFIG: Record<
  Difficulty,
  string
> = {
  beginner:
    "bg-emerald-500/10 text-emerald-300",

  intermediate:
    "bg-amber-500/10 text-amber-300",

  advanced:
    "bg-red-500/10 text-red-300",
};

const VERIFICATION_CONFIG = {
  pending: {
    label: "Pending",
    icon: ShieldAlert,
    className: "text-amber-300",
  },

  verified: {
    label: "Verified",
    icon: CircleCheck,
    className: "text-emerald-400",
  },

  rejected: {
    label: "Rejected",
    icon: CircleX,
    className: "text-red-400",
  },
};

function VerificationLabel({
  status,
}: {
  status: VerificationStatus;
}) {
  const config = VERIFICATION_CONFIG[status];

  const Icon = config.icon;

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        text-xs ${config.className}
      `}
    >
      <Icon size={14} />
      {config.label}
    </span>
  );
}

export default function TopicTable({
  topics,
  disabled,
  onEdit,
}: TopicTableProps) {
  return (
    <div className="admin-panel min-w-0 overflow-hidden">

      <div className="overflow-x-auto">

        <table className="w-full min-w-[1050px] text-left">

          {/* TABLE HEADER */}

          <thead className="bg-olive/60 border-b border-military">

            <tr className="text-[11px] uppercase tracking-wider text-muted">

              <th className="px-5 py-4 font-medium">
                Topic
              </th>

              <th className="px-4 py-4 font-medium">
                Difficulty
              </th>

              <th className="px-4 py-4 font-medium">
                Exams
              </th>

              <th className="px-4 py-4 font-medium">
                Duration
              </th>

              <th className="px-4 py-4 font-medium">
                Status
              </th>

              <th className="px-4 py-4 font-medium">
                Verification
              </th>

              <th className="px-4 py-4 font-medium">
                Order
              </th>

              <th className="px-5 py-4 font-medium text-right">
                Actions
              </th>

            </tr>

          </thead>

          {/* TABLE BODY */}

          <tbody className="divide-y divide-military">

            {topics.map((topic) => {
              const Icon = getSubjectIcon(
                topic.subject?.icon || "BookOpen"
              );

              const color = getSubjectColor(
                topic.subject?.color || "#C3B091"
              );

              return (
                <tr
                  key={topic._id}
                  className="hover:bg-white/[0.02] transition-colors"
                >

                  {/* TOPIC */}

                  <td className="px-5 py-5">

                    <div className="flex items-center gap-3">

                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${color}18`,
                          color,
                        }}
                      >
                        <Icon size={21} />
                      </div>

                      <div className="min-w-0 max-w-[280px]">

                        <p className="font-malayalam text-sm font-semibold leading-relaxed wrap-break-word">
                          {topic.titleMl}
                        </p>

                        {topic.title !== topic.titleMl && (
                          <p className="text-xs text-muted mt-1 wrap-break-word">
                            {topic.title}
                          </p>
                        )}

                        <p
                          className="text-[11px] mt-1"
                          style={{ color }}
                        >
                          {topic.subject?.name ||
                            "Missing subject"}
                        </p>

                        {topic.subject &&
                          !topic.subject.isActive && (
                            <p className="text-[10px] text-amber-300 mt-1">
                              Inactive subject
                            </p>
                          )}

                      </div>

                    </div>

                  </td>

                  {/* DIFFICULTY */}

                  <td className="px-4 py-5">

                    <span
                      className={`
                        inline-flex rounded-md
                        px-2.5 py-1.5 text-[11px]
                        capitalize
                        ${DIFFICULTY_CONFIG[topic.difficulty]}
                      `}
                    >
                      {topic.difficulty}
                    </span>

                  </td>

                  {/* EXAM TYPES */}

                  <td className="px-4 py-5">

                    <div className="flex flex-wrap gap-1.5">

                      {topic.examTypes.map((exam) => (
                        <span
                          key={exam}
                          className="px-2 py-1 rounded-md bg-military text-khaki text-[10px] font-semibold"
                        >
                          {exam}
                        </span>
                      ))}

                    </div>

                  </td>

                  {/* DURATION */}

                  <td className="px-4 py-5">

                    <span className="inline-flex items-center gap-1.5 text-xs text-muted whitespace-nowrap">

                      <Clock3 size={14} />

                      {topic.estimatedMinutes} min

                    </span>

                  </td>

                  {/* STATUS */}

                  <td className="px-4 py-5">

                    <span
                      className={`
                        inline-flex items-center gap-1.5
                        px-2.5 py-1.5 rounded-full
                        text-[11px] capitalize
                        ${
                          topic.status === "published"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-white/5 text-muted"
                        }
                      `}
                    >

                      <FileText size={12} />

                      {topic.status}

                    </span>

                  </td>

                  {/* VERIFICATION */}

                  <td className="px-4 py-5">

                    <VerificationLabel
                      status={topic.verificationStatus}
                    />

                  </td>

                  {/* ORDER */}

                  <td className="px-4 py-5">

                    <span className="text-xs text-muted">
                      {topic.order}
                    </span>

                  </td>

                  {/* ACTIONS */}

                  <td className="px-5 py-5">

                    <div className="flex items-center justify-end gap-2">

                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onEdit(topic)}
                        title="Edit topic information"
                        aria-label={`Edit ${topic.title}`}
                        className="w-9 h-9 rounded-lg border border-military flex items-center justify-center text-muted hover:text-khaki hover:bg-military transition-colors disabled:opacity-50"
                      >
                        <Pencil size={16} />
                      </button>

                      <Link
                        to={`/topics/${topic._id}/lesson`}
                        title="Open lesson editor"
                        aria-label={`Open lesson editor for ${topic.title}`}
                        className="w-9 h-9 rounded-lg bg-khaki/10 border border-khaki/20 flex items-center justify-center text-khaki hover:bg-khaki hover:text-olive transition-colors"
                      >
                        <FilePenLine size={17} />
                      </Link>

                    </div>

                  </td>

                </tr>
              );
            })}

          </tbody>

        </table>

      </div>

    </div>
  );
}