import {
    useState,
    useEffect,
} from "react";

import {
    useNavigate,
    useParams,
    useBlocker,
} from "react-router-dom";

import {
    ArrowLeft,
    BookOpen,
    Clock3,
    Save,
    LoaderCircle,
    RefreshCw,
    AlertCircle,
    CircleCheck,
    FileText,
    NotebookPen,
    ListChecks,
    Lightbulb,
    LibraryBig,
    ShieldCheck,
    Undo2,
    X,
    Info,
} from "lucide-react";

import {
    useLessonEditor,
} from "../hooks/useLessonEditor";

import MarkdownEditor from
    "../components/lesson/MarkdownEditor";

import LessonListEditor from
    "../components/lesson/LessonListEditor";

import SourceEditor from
    "../components/lesson/SourceEditor";

import type {
    LessonTab,
} from "../types/lesson";

// ========================================
// DATE FORMAT
// ========================================

function formatSavedDate(
    value: string | null
): string {
    if (!value) return "Not saved";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unknown";
    }

    return new Intl.DateTimeFormat(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            hour: "numeric",
            minute: "2-digit",
            timeZone: "Asia/Kolkata",
        }
    ).format(date);
}

// ========================================
// MAIN PAGE
// ========================================

export default function LessonEditor() {
    const { topicId } = useParams<{
        topicId: string;
    }>();

    const navigate = useNavigate();

    const [activeTab, setActiveTab] =
        useState<LessonTab>("lesson");

    const {
        topic,
        form,

        loading,
        saving,
        isDirty,

        error,
        actionError,
        notice,

        saveStatus,
        lastSavedAt,

        wordCount,
        characterCount,

        updateField,
        saveDraft,
        discardChanges,
        reload,

        clearNotice,
        clearActionError,
    } = useLessonEditor(topicId);

    const blocker = useBlocker(
        ({ currentLocation, nextLocation }) =>
            (isDirty || saving) &&
            (
                currentLocation.pathname !==
                nextLocation.pathname ||
                currentLocation.search !==
                nextLocation.search
            )
    );

    useEffect(() => {
        if (blocker.state !== "blocked") {
            return;
        }

        if (saving) {
            window.alert(
                "Please wait until saving is complete."
            );

            blocker.reset();
            return;
        }

        if (!isDirty) {
            blocker.proceed();
            return;
        }

        const confirmed = window.confirm(
            "You have unsaved changes. " +
            "Leave without saving?"
        );

        if (confirmed) {
            blocker.proceed();
        } else {
            blocker.reset();
        }
    }, [blocker, saving, isDirty]);

    useEffect(() => {
        setActiveTab("lesson");
    }, [topicId]);

    // ========================================
    // BACK NAVIGATION
    // ========================================

    const goBack = () => {
        if (saving) return;

        navigate("/topics");
    };
    
    // ========================================
    // TABS
    // ========================================

    const tabs = [
        {
            id: "lesson",
            label: "Lesson",
            icon: FileText,
            count: null,
        },
        {
            id: "notes",
            label: "Short Notes",
            icon: NotebookPen,
            count: form.shortNotes.length,
        },
        {
            id: "points",
            label: "Key Points",
            icon: ListChecks,
            count: form.keyPoints.length,
        },
        {
            id: "facts",
            label: "Important Facts",
            icon: Lightbulb,
            count: form.importantFacts.length,
        },
        {
            id: "sources",
            label: "Sources",
            icon: LibraryBig,
            count: form.sources.length,
        },
    ] as const;

    // ========================================
    // LOADING
    // ========================================

    if (loading) {
        return (
            <div className="space-y-5 animate-pulse">

                <div className="h-5 w-32 bg-military rounded" />

                <div className="admin-panel p-6 space-y-4">

                    <div className="h-4 w-48 bg-military rounded" />

                    <div className="h-10 w-2/3 bg-military rounded" />

                    <div className="h-4 w-1/3 bg-military rounded" />

                </div>

                <div className="admin-panel min-h-125 flex flex-col items-center justify-center">

                    <LoaderCircle
                        size={35}
                        className="text-khaki animate-spin"
                    />

                    <p className="text-sm text-muted mt-4">
                        Loading Lesson Studio...
                    </p>

                </div>

            </div>
        );
    }

    // ========================================
    // ERROR STATE
    // ========================================

    if (error || !topic) {
        return (
            <div className="space-y-5">

                <button
                    type="button"
                    onClick={goBack}
                    className="flex items-center gap-2 text-sm text-muted hover:text-khaki"
                >

                    <ArrowLeft size={17} />

                    Back to Topics

                </button>

                <div className="admin-panel p-12 text-center">

                    <AlertCircle
                        size={40}
                        className="text-red-400 mx-auto"
                    />

                    <h2 className="font-heading text-3xl font-bold mt-4">
                        Unable to load lesson
                    </h2>

                    <p className="text-sm text-muted mt-3">
                        {error || "Topic not found."}
                    </p>

                    <button
                        type="button"
                        onClick={reload}
                        className="admin-primary-button mt-5"
                    >

                        <RefreshCw size={16} />

                        Try Again

                    </button>

                </div>

            </div>
        );
    }

    return (
        <div className="max-w-450 mx-auto min-w-0 space-y-5 pb-10">

            {/* BREADCRUMB */}

            <div className="flex flex-wrap items-center justify-between gap-3">

                <button
                    type="button"
                    disabled={saving}
                    onClick={goBack}
                    className="flex items-center gap-2 text-sm text-muted hover:text-khaki"
                >

                    <ArrowLeft size={17} />

                    Back to Topics

                </button>

                <p className="text-xs text-muted">

                    Content Management

                    <span className="mx-2">/</span>

                    Lesson Studio

                </p>

            </div>

            {/* TOPIC HEADER */}

            <section className="admin-panel p-5 md:p-7">

                <div className="flex flex-wrap items-start justify-between gap-5">

                    <div className="min-w-0 flex-1">

                        <p className="text-[11px] tracking-[0.2em] uppercase text-khaki font-semibold">
                            Malayalam Lesson Studio
                        </p>

                        <h1 className="font-malayalam text-2xl md:text-4xl font-bold leading-relaxed mt-4 wrap-break-word">
                            {topic.titleMl}
                        </h1>

                        {topic.title !== topic.titleMl && (
                            <p className="text-sm text-muted mt-2">
                                {topic.title}
                            </p>
                        )}

                        <div className="flex flex-wrap items-center gap-4 mt-5 text-xs text-muted">

                            <span className="flex items-center gap-2">

                                <BookOpen size={16} />

                                {topic.subject?.name ||
                                    "Unknown Subject"}

                            </span>

                            <span className="flex items-center gap-2">

                                <Clock3 size={16} />

                                {topic.estimatedMinutes} min

                            </span>

                            <span className="capitalize">
                                {topic.difficulty}
                            </span>

                            {topic.examTypes.map((exam) => (
                                <span
                                    key={exam}
                                    className="px-2 py-1 bg-military text-khaki rounded-md text-[10px]"
                                >
                                    {exam}
                                </span>
                            ))}

                        </div>

                    </div>

                    {/* SAVE BUTTON */}

                    <div className="flex items-center gap-2">

                        <button
                            type="button"
                            disabled={saving}
                            onClick={reload}
                            aria-label="Reload lesson"
                            title="Reload lesson"
                            className="lesson-toolbar-button border border-military"
                        >

                            <RefreshCw size={18} />

                        </button>

                        <button
                            type="button"
                            disabled={saving || !isDirty}
                            onClick={() =>
                                void saveDraft()
                            }
                            className="admin-primary-button"
                        >

                            {saving ? (
                                <LoaderCircle
                                    size={17}
                                    className="animate-spin"
                                />
                            ) : (
                                <Save size={17} />
                            )}

                            {saving
                                ? "Saving..."
                                : "Save Draft"}

                        </button>

                    </div>

                </div>

                {/* STATUS BAR */}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-5 mt-5 border-t border-military">

                    <div className="flex flex-wrap items-center gap-3">

                        <span
                            className={`
                px-3 py-1.5 rounded-md
                text-[11px] capitalize
                ${topic.status === "published"
                                    ? "bg-emerald-500/10 text-emerald-300"
                                    : "bg-military text-muted"
                                }
              `}
                        >

                            {topic.status}

                        </span>

                        <span
                            className={`
                inline-flex items-center gap-1.5
                text-xs capitalize
                ${topic.verificationStatus ===
                                    "verified"
                                    ? "text-emerald-400"
                                    : topic.verificationStatus ===
                                        "rejected"
                                        ? "text-red-400"
                                        : "text-amber-300"
                                }
              `}
                        >

                            <ShieldCheck size={15} />

                            {topic.verificationStatus}

                        </span>

                    </div>

                    <div
                        role="status"
                        className="flex items-center gap-2 text-xs"
                    >

                        {saving ? (
                            <>
                                <LoaderCircle
                                    size={14}
                                    className="animate-spin text-khaki"
                                />

                                <span className="text-khaki">
                                    Saving lesson...
                                </span>
                            </>
                        ) : saveStatus === "error" ? (
                            <>
                                <AlertCircle
                                    size={14}
                                    className="text-red-400"
                                />

                                <span className="text-red-400">
                                    Save failed
                                </span>
                            </>
                        ) : isDirty ? (
                            <>
                                <span className="w-2 h-2 rounded-full bg-amber-400" />

                                <span className="text-amber-300">
                                    Unsaved changes
                                </span>
                            </>
                        ) : (
                            <>
                                <CircleCheck
                                    size={14}
                                    className="text-emerald-400"
                                />

                                <span className="text-muted">
                                    No unsaved changes
                                </span>
                            </>
                        )}

                    </div>

                </div>

            </section>

            {/* PUBLISHED CONTENT WARNING */}

            {(
                topic.status === "published" ||
                topic.verificationStatus === "verified"
            ) && (
                    <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-500/20 bg-amber-500/5">

                        <Info
                            size={18}
                            className="text-amber-300 shrink-0"
                        />

                        <p className="text-xs text-muted leading-relaxed">
                            This lesson is published or verified.
                            Saving changes will move it back to
                            draft and require another verification.
                        </p>

                    </div>
                )}

            {/* SUCCESS NOTICE */}

            {notice && (
                <div
                    role="status"
                    className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm"
                >

                    <CircleCheck
                        size={18}
                        className="shrink-0"
                    />

                    <span className="flex-1">
                        {notice}
                    </span>

                    <button
                        type="button"
                        onClick={clearNotice}
                        aria-label="Dismiss notification"
                    >

                        <X size={17} />

                    </button>

                </div>
            )}

            {/* ACTION ERROR */}

            {actionError && (
                <div
                    role="alert"
                    className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm"
                >

                    <AlertCircle
                        size={18}
                        className="shrink-0"
                    />

                    <span className="flex-1">
                        {actionError}
                    </span>

                    <button
                        type="button"
                        onClick={clearActionError}
                        aria-label="Dismiss error"
                    >

                        <X size={17} />

                    </button>

                </div>
            )}

            {/* EDITOR TABS */}

            <nav
                aria-label="Lesson sections"
                className="admin-panel flex items-center gap-1 p-2 overflow-x-auto"
            >

                {tabs.map((tab) => {
                    const Icon = tab.icon;

                    const active =
                        activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                                setActiveTab(tab.id)
                            }
                            className={`
                flex items-center gap-2
                px-4 py-3 rounded-lg
                whitespace-nowrap text-xs
                font-medium transition-colors
                ${active
                                    ? "bg-military text-khaki"
                                    : "text-muted hover:text-cream"
                                }
              `}
                        >

                            <Icon size={17} />

                            {tab.label}

                            {tab.count !== null && (
                                <span className="px-1.5 py-0.5 rounded bg-olive text-[10px]">

                                    {tab.count}

                                </span>
                            )}

                        </button>
                    );
                })}

            </nav>

            {/* LESSON CONTENT */}

            {activeTab === "lesson" && (
                <MarkdownEditor
                    value={form.content}
                    disabled={saving}
                    onChange={(value) =>
                        updateField("content", value)
                    }
                />
            )}

            {/* SHORT NOTES */}

            {activeTab === "notes" && (
                <LessonListEditor
                    key="short-notes"
                    title="Short Notes"
                    description="Quick revision notes for students."
                    itemLabel="Note"
                    placeholder="ചുരുക്കക്കുറിപ്പ് എഴുതുക..."
                    items={form.shortNotes}
                    disabled={saving}
                    onChange={(items) =>
                        updateField("shortNotes", items)
                    }
                />
            )}

            {/* KEY POINTS */}

            {activeTab === "points" && (
                <LessonListEditor
                    key="key-points"
                    title="Key Points"
                    description="Important exam-focused learning points."
                    itemLabel="Point"
                    placeholder="പ്രധാന പോയിന്റ് എഴുതുക..."
                    items={form.keyPoints}
                    disabled={saving}
                    onChange={(items) =>
                        updateField("keyPoints", items)
                    }
                />
            )}

            {/* IMPORTANT FACTS */}

            {activeTab === "facts" && (
                <LessonListEditor
                    key="important-facts"
                    title="Important Facts"
                    description="Important dates, names and facts for PSC."
                    itemLabel="Fact"
                    placeholder="പ്രധാന വസ്തുത എഴുതുക..."
                    items={form.importantFacts}
                    disabled={saving}
                    onChange={(items) =>
                        updateField("importantFacts", items)
                    }
                />
            )}

            {/* SOURCE REFERENCES */}

            {activeTab === "sources" && (
                <SourceEditor
                    sources={form.sources}
                    sourceType={form.sourceType}
                    disabled={saving}
                    onSourcesChange={(sources) =>
                        updateField("sources", sources)
                    }
                    onSourceTypeChange={(type) =>
                        updateField("sourceType", type)
                    }
                />
            )}

            {/* CONTENT STATISTICS */}

            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">

                {[
                    {
                        label: "Words",
                        value: wordCount,
                    },
                    {
                        label: "Characters",
                        value: characterCount,
                    },
                    {
                        label: "Revision Items",
                        value:
                            form.shortNotes.length +
                            form.keyPoints.length +
                            form.importantFacts.length,
                    },
                    {
                        label: "References",
                        value: form.sources.length,
                    },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="admin-panel p-4"
                    >

                        <p className="text-xs text-muted">
                            {item.label}
                        </p>

                        <p className="font-heading text-3xl font-bold text-khaki mt-2">
                            {item.value}
                        </p>

                    </div>
                ))}

            </section>

            {/* BOTTOM SAVE BAR */}

            <section className="admin-panel p-4 flex flex-wrap items-center justify-between gap-4">

                <div>

                    <p className="text-xs text-muted">
                        Last updated
                    </p>

                    <p className="text-sm text-cream mt-1">

                        {formatSavedDate(lastSavedAt)}

                    </p>

                </div>

                <div className="flex flex-wrap items-center gap-3">

                    <button
                        type="button"
                        disabled={saving || !isDirty}
                        onClick={discardChanges}
                        className="flex items-center gap-2 px-4 py-3 rounded-lg border border-military text-xs text-muted hover:text-cream disabled:opacity-40"
                    >

                        <Undo2 size={16} />

                        Discard Changes

                    </button>

                    <button
                        type="button"
                        disabled={saving || !isDirty}
                        onClick={() =>
                            void saveDraft()
                        }
                        className="admin-primary-button"
                    >

                        {saving ? (
                            <LoaderCircle
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <Save size={17} />
                        )}

                        {saving
                            ? "Saving..."
                            : "Save Draft"}

                    </button>

                </div>

            </section>

        </div>
    );
}