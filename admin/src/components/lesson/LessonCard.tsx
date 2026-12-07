import { Link } from "react-router-dom";

import {
    BookOpen,
    Landmark,
    Globe,
    Scale,
    FlaskConical,
    Calculator,
    Brain,
    Languages,
    Newspaper,
    Shield,
    Puzzle,
    ChartNoAxesCombined,
    Clock3,
    FilePenLine,
    CircleCheck,
    Circle,
    ShieldCheck,
    LoaderCircle,
    AlertCircle,
    ArrowUpRight,
    ClipboardCheck
} from "lucide-react";

import type {
    LucideIcon,
} from "lucide-react";

import type {
    StudioLesson,
} from "../../types/lessonStudio";

interface LessonCardProps {
    lesson: StudioLesson;
    completionLoading: boolean;
}

// ========================================
// SUBJECT ICONS
// ========================================

const subjectIcons: Record<
    string,
    LucideIcon
> = {
    BookOpen,
    Landmark,
    Globe,
    Scale,
    FlaskConical,
    Calculator,
    Brain,
    Languages,
    Newspaper,
    Shield,
    Puzzle,
    ChartNoAxesCombined,
};

// ========================================
// DATE FORMAT
// ========================================

function formatDate(
    value: string
): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unknown";
    }

    return new Intl.DateTimeFormat(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Kolkata",
        }
    ).format(date);
}

// ========================================
// MAIN COMPONENT
// ========================================

export default function LessonCard({
    lesson,
    completionLoading,
}: LessonCardProps) {
    const SubjectIcon =
        subjectIcons[
        lesson.subject?.icon || ""
        ] || BookOpen;

    const subjectColor =
        lesson.subject?.color &&
            /^#[0-9a-f]{6}$/i.test(
                lesson.subject.color
            )
            ? lesson.subject.color
            : "#C3B091";

    const completion = lesson.completion;

    const isPublished =
        lesson.status === "published";

    const verificationClass =
        lesson.verificationStatus ===
            "verified"
            ? "text-emerald-400"
            : lesson.verificationStatus ===
                "rejected"
                ? "text-red-400"
                : "text-amber-300";

    const sections = completion
        ? [
            {
                label: "Lesson",
                completed: completion.hasContent,
            },
            {
                label: "Notes",
                completed:
                    completion.hasShortNotes,
            },
            {
                label: "Points",
                completed:
                    completion.hasKeyPoints,
            },
            {
                label: "Facts",
                completed:
                    completion.hasImportantFacts,
            },
            {
                label: "Sources",
                completed:
                    completion.hasSources,
            },
        ]
        : [];

    const editorLabel =
        completion?.hasContent === false
            ? "Start Writing"
            : "Open Editor";

    return (
        <article className="studio-lesson-card">

            {/* TOPIC HEADER */}

            <div className="flex items-start gap-4">

                <div
                    className="studio-subject-icon"
                    style={{
                        backgroundColor:
                            `${subjectColor}15`,

                        color: subjectColor,

                        borderColor:
                            `${subjectColor}30`,
                    }}
                >
                    <SubjectIcon size={23} />
                </div>

                <div className="min-w-0 flex-1">

                    <h3 className="font-malayalam text-base font-semibold leading-relaxed wrap-break-word">

                        {lesson.titleMl ||
                            lesson.title}

                    </h3>

                    {lesson.title !==
                        lesson.titleMl && (
                            <p className="text-xs text-muted mt-1 wrap-break-word">

                                {lesson.title}

                            </p>
                        )}

                    <p className="text-xs text-muted mt-2">

                        {lesson.subject?.name ||
                            "Unknown Subject"}

                    </p>

                </div>

                <span
                    className={`
            shrink-0 px-2.5 py-1.5
            rounded-md text-[10px]
            font-medium capitalize
            ${isPublished
                            ? "bg-emerald-500/10 text-emerald-300"
                            : "bg-military text-khaki"
                        }
          `}
                >

                    {lesson.status}

                </span>

            </div>

            {/* TOPIC METADATA */}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">

                <span className="flex items-center gap-1.5">

                    <Clock3 size={14} />

                    {lesson.estimatedMinutes} min

                </span>

                <span className="capitalize">

                    {lesson.difficulty}

                </span>

                <span
                    className={`
            flex items-center gap-1.5
            capitalize
            ${verificationClass}
          `}
                >

                    <ShieldCheck size={14} />

                    {lesson.verificationStatus}

                </span>

            </div>

            {/* EXAM TYPES */}

            <div className="flex flex-wrap items-center gap-2">

                {lesson.examTypes?.map((exam) => (
                    <span
                        key={exam}
                        className="px-2 py-1 text-[10px] rounded border border-military text-khaki"
                    >

                        {exam}

                    </span>
                ))}

                {lesson.subject?.isActive ===
                    false && (
                        <span className="text-[10px] text-amber-300">

                            Inactive Subject

                        </span>
                    )}

            </div>

            {/* CONTENT COMPLETION */}

            <div className="studio-completion-panel">

                <div className="flex items-center justify-between gap-3">

                    <p className="text-xs text-muted">

                        Content Completion

                    </p>

                    {completion ? (
                        <span className="font-heading text-xl font-bold text-khaki">

                            {completion.percentage}%

                        </span>
                    ) : completionLoading ? (
                        <LoaderCircle
                            size={15}
                            className="animate-spin text-muted"
                        />
                    ) : (
                        <span className="text-xs text-muted">

                            Unavailable

                        </span>
                    )}

                </div>

                {completion ? (
                    <>

                        <div
                            role="progressbar"
                            aria-label="Lesson content completion"
                            aria-valuenow={
                                completion.percentage
                            }
                            aria-valuemin={0}
                            aria-valuemax={100}
                            className="studio-progress-track"
                        >

                            <div
                                className="studio-progress-fill"
                                style={{
                                    width:
                                        `${completion.percentage}%`,

                                    backgroundColor:
                                        completion.percentage === 100
                                            ? "#91AB78"
                                            : "#C3B091",
                                }}
                            />

                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">

                            {sections.map((section) => (
                                <div
                                    key={section.label}
                                    className={`
                    flex items-center gap-1.5
                    text-[11px]
                    ${section.completed
                                            ? "text-emerald-400"
                                            : "text-muted"
                                        }
                  `}
                                >

                                    {section.completed ? (
                                        <CircleCheck
                                            size={13}
                                            className="shrink-0"
                                        />
                                    ) : (
                                        <Circle
                                            size={13}
                                            className="shrink-0"
                                        />
                                    )}

                                    {section.label}

                                </div>
                            ))}

                        </div>

                        <p className="text-[11px] text-muted">

                            {completion.completedSections}{" "}
                            of {completion.totalSections}{" "}
                            sections completed

                        </p>

                    </>
                ) : completionLoading ? (
                    <div className="space-y-3 animate-pulse">

                        <div className="h-1.5 rounded-full bg-military" />

                        <div className="h-3 w-2/3 rounded bg-military" />

                    </div>
                ) : (
                    <div className="flex items-center gap-2 text-xs text-muted">

                        <AlertCircle size={14} />

                        Unable to calculate completion.

                    </div>
                )}

            </div>

            {/* FOOTER */}

            <div className="studio-card-footer">

                <div>

                    <p className="text-[10px] text-muted">

                        Last Updated

                    </p>

                    <p className="text-xs text-cream mt-1">

                        {formatDate(lesson.updatedAt)}

                    </p>

                </div>

                <Link
                    to={`/topics/${lesson._id}/lesson`}
                    className="studio-editor-button"
                >

                    <FilePenLine size={16} />

                    {editorLabel}

                    <ArrowUpRight size={14} />

                </Link>

                <Link
                    to={`/verification/${lesson._id}`}
                    className="studio-secondary-button"
                >
                    <ClipboardCheck size={15} />

                    Review
                </Link>

            </div>

        </article>
    );
}