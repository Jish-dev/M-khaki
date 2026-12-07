import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock3,
  FileText,
  ListChecks,
  Lightbulb,
  LibraryBig,
  BrainCircuit,
  Cloud,
  CloudUpload,
  CloudOff,
  LoaderCircle,
  AlertCircle,
  LockKeyhole,
  RotateCcw,
  GraduationCap,
  Play,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

import { motion } from "motion/react";

import useTopicLearning from "../hooks/useTopicLearning";

import LessonContent from "../components/knowledge/LessonContent";

import type {
  TopicNavigation,
} from "../types/knowledge";

// ========================================
// LESSON TABS
// ========================================

type LessonTab =
  | "lesson"
  | "notes"
  | "points"
  | "facts"
  | "sources";

const TABS: {
  id: LessonTab;
  label: string;
  icon: LucideIcon;
}[] = [

  {
    id: "lesson",
    label: "Lesson",
    icon: BookOpen,
  },

  {
    id: "notes",
    label: "Short Notes",
    icon: FileText,
  },

  {
    id: "points",
    label: "Key Points",
    icon: ListChecks,
  },

  {
    id: "facts",
    label: "Important Facts",
    icon: Lightbulb,
  },

  {
    id: "sources",
    label: "Sources",
    icon: LibraryBig,
  },

];

// ========================================
// PROGRESS BAR
// ========================================

function ProgressBar({
  value,
  completed,
}: {
  value: number;
  completed: boolean;
}) {

  const percentage = Math.max(
    0,
    Math.min(100, value)
  );

  return (

    <div
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentage}
      className="h-2 overflow-hidden rounded-full bg-olive"
    >

      <motion.div
        initial={{ width: 0 }}
        animate={{
          width: `${percentage}%`,
        }}
        transition={{
          duration: 0.3,
        }}
        className={`h-full rounded-full ${
          completed
            ? "bg-green-400"
            : "bg-khaki"
        }`}
      />

    </div>

  );

}

// ========================================
// EMPTY CONTENT
// ========================================

function EmptyContent({
  title,
  description,
}: {
  title: string;
  description: string;
}) {

  return (

    <div className="py-12 text-center">

      <FileText
        size={38}
        strokeWidth={1.2}
        className="mx-auto mb-4 text-khaki/50"
      />

      <h3 className="font-semibold">
        {title}
      </h3>

      <p className="mx-auto mt-3 max-w-sm font-malayalam text-xs leading-relaxed text-muted">

        {description}

      </p>

    </div>

  );

}

// ========================================
// STUDY NOTES LIST
// ========================================

function StudyList({
  items,
  title,
  description,
  icon: Icon,
}: {
  items: string[];
  title: string;
  description: string;
  icon: LucideIcon;
}) {

  if (!items.length) {

    return (

      <EmptyContent
        title="Content Not Available"
        description="ഈ വിഭാഗത്തിലെ പഠനവിവരങ്ങൾ ഇതുവരെ ചേർത്തിട്ടില്ല."
      />

    );

  }

  return (

    <div>

      <div className="mb-6 flex items-start gap-3">

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-military text-khaki">

          <Icon size={22} />

        </div>

        <div>

          <h2 className="font-semibold">
            {title}
          </h2>

          <p className="mt-2 font-malayalam text-xs leading-relaxed text-muted">

            {description}

          </p>

        </div>

      </div>

      <div className="space-y-3">

        {items.map((item, index) => (

          <div
            key={index}
            className="flex items-start gap-3 rounded-xl border border-white/5 bg-olive/50 p-4"
          >

            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-military font-heading text-sm font-bold text-khaki">

              {String(index + 1).padStart(2, "0")}

            </span>

            <div className="min-w-0 flex-1 font-malayalam text-sm leading-[1.9] text-cream/90">

              <LessonContent content={item} />

            </div>

          </div>

        ))}

      </div>

    </div>

  );

}

// ========================================
// SAFE SOURCE URL
// ========================================

function getSafeSourceUrl(
  value?: string
): string | null {

  if (!value) return null;

  try {

    const url = new URL(value);

    if (
      url.protocol === "https:" ||
      url.protocol === "http:"
    ) {

      return url.href;

    }

    return null;

  } catch {

    return null;

  }

}

// ========================================
// SOURCE REFERENCES
// ========================================

function SourcesPanel({
  sources,
}: {
  sources: {
    title: string;
    url?: string;
    page?: number;
  }[];
}) {

  if (!sources.length) {

    return (

      <EmptyContent
        title="No Source References"
        description="ഈ പാഠത്തിന്റെ ഉറവിട വിവരങ്ങൾ ഇതുവരെ ചേർത്തിട്ടില്ല."
      />

    );

  }

  return (

    <div>

      <div className="mb-6">

        <h2 className="font-semibold">
          Source References
        </h2>

        <p className="mt-2 font-malayalam text-xs leading-relaxed text-muted">

          ഈ പാഠം തയ്യാറാക്കാൻ ഉപയോഗിച്ച
          പഠനസ്രോതസ്സുകൾ.

        </p>

      </div>

      <div className="space-y-3">

        {sources.map((source, index) => {

          const safeUrl =
            getSafeSourceUrl(source.url);

          return (

            <article
              key={index}
              className="flex items-start gap-3 rounded-xl border border-white/5 bg-olive/50 p-4"
            >

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-military text-khaki">

                <LibraryBig size={19} />

              </div>

              <div className="min-w-0 flex-1">

                <h3 className="break-words font-malayalam text-sm font-medium leading-relaxed">

                  {source.title}

                </h3>

                {source.page !== undefined && (

                  <p className="mt-2 text-xs text-muted">

                    Page {source.page}

                  </p>

                )}

                {safeUrl && (

                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-xs text-khaki hover:underline"
                  >

                    View Reference

                    <ExternalLink size={13} />

                  </a>

                )}

              </div>

            </article>

          );

        })}

      </div>

    </div>

  );

}

// ========================================
// LESSON NAVIGATION CARD
// ========================================

function NavigationCard({
  topic,
  direction,
  disabled,
  onNavigate,
}: {
  topic: TopicNavigation | null;
  direction: "previous" | "next";
  disabled: boolean;
  onNavigate: (id: string) => void;
}) {

  const isNext =
    direction === "next";

  const Icon =
    isNext ? ArrowRight : ArrowLeft;

  return (

    <button
      type="button"
      disabled={!topic || disabled}
      onClick={() => {

        if (topic) {

          onNavigate(topic._id);

        }

      }}
      className={`group flex min-w-0 items-center gap-3 rounded-xl border border-white/5 bg-panel p-4 text-left transition hover:border-khaki/30 disabled:cursor-not-allowed disabled:opacity-40 ${
        isNext
          ? "flex-row-reverse text-right"
          : ""
      }`}
    >

      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-military text-khaki">

        <Icon size={17} />

      </div>

      <div className="min-w-0 flex-1">

        <p className="text-[10px] text-muted">

          {isNext
            ? "Next Lesson"
            : "Previous Lesson"}

        </p>

        <h3 className="mt-2 truncate font-malayalam text-xs font-medium">

          {topic
            ? topic.titleMl || topic.title
            : "No Lesson"}

        </h3>

      </div>

    </button>

  );

}

// ========================================
// TOPIC LEARNING PAGE
// ========================================

export default function TopicLearning() {

  const { topicId = "" } = useParams();

  const navigate = useNavigate();

  const [activeTab, setActiveTab] =
    useState<LessonTab>("lesson");

  const [navigationError, setNavigationError] =
    useState("");

  const [navigating, setNavigating] =
    useState(false);

  const lessonRef =
    useRef<HTMLDivElement | null>(null);

  const {

    topic,
    readingProgress,

    isAvailable,
    isCompleted,
    isStarted,
    isBookmarked,

    loading,
    error,
    actionError,
    notice,

    saveStatus,
    starting,
    updatingBookmark,
    updatingCompletion,
    busy,

    beginLearning,
    trackReading,
    toggleBookmark,
    changeCompletion,
    flushProgress,

    retry,

  } = useTopicLearning(topicId);

  // ======================================
  // RESET ON LESSON CHANGE
  // ======================================

  useEffect(() => {

    setActiveTab("lesson");

    setNavigationError("");

    setNavigating(false);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });

  }, [topicId]);

  // ======================================
  // READING PROGRESS TRACKING
  // ======================================

  useEffect(() => {

    if (
      loading ||
      !isAvailable ||
      !isStarted ||
      isCompleted ||
      activeTab !== "lesson"
    ) {
      return;
    }

    const element = lessonRef.current;

    if (!element) return;

    let frame = 0;

    const calculateProgress = () => {

      const rect =
        element.getBoundingClientRect();

      const visibleReadingLine =
        window.innerHeight * 0.8;

      const readDistance =
        visibleReadingLine - rect.top;

      const percentage =
        (readDistance /
          Math.max(rect.height, 1)) * 100;

      trackReading(percentage);

    };

    const handleScroll = () => {

      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(
        calculateProgress
      );

    };

    // Only calculate after an actual scroll
    // event rather than immediately on load.

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {

      cancelAnimationFrame(frame);

      window.removeEventListener(
        "scroll",
        handleScroll
      );

    };

  }, [
    loading,
    isAvailable,
    isStarted,
    isCompleted,
    activeTab,
    trackReading,
  ]);

  // ======================================
  // SAVE BEFORE NAVIGATION
  // ======================================

  const navigateSafely = async (
    path: string
  ) => {

    if (busy || navigating) return;

    try {

      setNavigating(true);

      setNavigationError("");

      const saved =
        await flushProgress();

      if (!saved) {

        setNavigationError(
          "Reading progress could not be saved. Please retry before leaving."
        );

        return;

      }

      navigate(path);

    } finally {

      setNavigating(false);

    }

  };

  // ======================================
  // CHANGE TAB
  // ======================================

  const changeTab = async (
    tab: LessonTab
  ) => {

    if (tab === activeTab) return;

    if (
      activeTab === "lesson" &&
      isStarted &&
      !isCompleted
    ) {

      if (busy) return;

      const saved =
        await flushProgress();

      if (!saved) {

        setNavigationError(
          "Unable to save reading progress. Please retry."
        );

        return;

      }

    }

    setNavigationError("");

    setActiveTab(tab);

  };

  // ======================================
  // LOADING STATE
  // ======================================

  if (loading) {

    return (

      <div className="space-y-6">

        <div className="h-5 w-48 animate-pulse rounded bg-military" />

        <div className="h-64 animate-pulse rounded-2xl bg-military" />

        <div className="h-12 animate-pulse rounded-xl bg-panel" />

        <div className="space-y-5 rounded-2xl bg-panel p-6">

          {Array.from({
            length: 8,
          }).map((_, index) => (

            <div
              key={index}
              className="h-4 animate-pulse rounded bg-military"
              style={{
                width:
                  index % 3 === 0
                    ? "65%"
                    : "100%",
              }}
            />

          ))}

        </div>

      </div>

    );

  }

  // ======================================
  // ERROR STATE
  // ======================================

  if (!topic || error) {

    return (

      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">

        <AlertCircle
          size={48}
          strokeWidth={1.3}
          className="mb-5 text-khaki"
        />

        <h1 className="font-heading text-3xl font-bold">

          Lesson Unavailable

        </h1>

        <p className="mt-3 max-w-sm text-sm text-muted">

          {error ||
            "Unable to load lesson."}

        </p>

        <button
          type="button"
          onClick={() => void retry()}
          className="mt-6 flex items-center gap-2 rounded-lg bg-khaki px-5 py-3 text-xs font-semibold text-olive"
        >

          <RefreshCw size={16} />

          Retry Connection

        </button>

        <Link
          to="/knowledge"
          className="mt-4 flex items-center gap-2 text-xs text-muted hover:text-khaki"
        >

          <ArrowLeft size={15} />

          Knowledge Base

        </Link>

      </div>

    );

  }

  // ======================================
  // SUBJECT INFORMATION
  // ======================================

  const subject =
    typeof topic.subject === "object"
      ? topic.subject
      : null;

  const subjectPath =
    subject?.slug
      ? `/knowledge/${subject.slug}`
      : "/knowledge";

  const color =
    subject?.color &&
    /^#[0-9a-f]{6}$/i.test(subject.color)
      ? subject.color
      : "#C3B091";

  const hasContent =
    Boolean(topic.content?.trim());

  // ======================================
  // DRAFT LESSON
  // ======================================

  if (!isAvailable) {

    return (

      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">

        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-military text-khaki">

          <LockKeyhole size={36} />

        </div>

        <p className="mb-3 text-[10px] font-semibold tracking-widest text-khaki">

          LEARNING CONTENT UNDER PREPARATION

        </p>

        <h1 className="max-w-xl font-malayalam text-2xl font-bold leading-relaxed">

          {topic.titleMl || topic.title}

        </h1>

        <p className="mt-4 max-w-md font-malayalam text-sm leading-relaxed text-muted">

          ഈ പാഠത്തിന്റെ പഠനവിവരങ്ങൾ
          തയ്യാറാക്കിക്കൊണ്ടിരിക്കുകയാണ്.
          പരിശോധന പൂർത്തിയാക്കിയ ശേഷം
          പഠനത്തിനായി ലഭ്യമാക്കും.

        </p>

        <Link
          to={subjectPath}
          className="mt-6 flex items-center gap-2 rounded-lg bg-khaki px-5 py-3 text-xs font-semibold text-olive"
        >

          <ArrowLeft size={16} />

          Back to Subject

        </Link>

      </div>

    );

  }

  // ======================================
  // MAIN UI
  // ======================================

  return (

    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mx-auto max-w-5xl space-y-6"
    >

      {/* ==================================
          BREADCRUMB
      ================================== */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <button
          type="button"
          disabled={busy || navigating}
          onClick={() =>
            void navigateSafely(subjectPath)
          }
          className="flex items-center gap-2 text-xs text-muted transition hover:text-khaki disabled:opacity-50"
        >

          <ArrowLeft size={17} />

          {subject?.name ||
            "Knowledge Base"}

        </button>

        <div className="flex items-center gap-2">

          <span className="text-[10px] text-muted">

            LESSON{" "}

            {String(topic.order).padStart(
              2,
              "0"
            )}

          </span>

          <button
            type="button"
            disabled={busy || navigating}
            onClick={() =>
              void toggleBookmark()
            }
            aria-pressed={isBookmarked}
            aria-label={
              isBookmarked
                ? "Remove bookmark"
                : "Bookmark lesson"
            }
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition disabled:opacity-50 ${
              isBookmarked
                ? "border-khaki/20 bg-khaki/10 text-khaki"
                : "border-white/5 bg-panel text-muted hover:text-khaki"
            }`}
          >

            {updatingBookmark ? (

              <LoaderCircle
                size={18}
                className="animate-spin"
              />

            ) : isBookmarked ? (

              <BookmarkCheck
                size={20}
                fill="currentColor"
                fillOpacity={0.15}
              />

            ) : (

              <Bookmark size={20} />

            )}

          </button>

        </div>

      </div>

      {/* ==================================
          LESSON HERO
      ================================== */}

      <section className="relative overflow-hidden rounded-2xl border border-khaki/10 bg-military p-6 md:p-9">

        <BookOpen
          size={280}
          strokeWidth={0.5}
          style={{ color }}
          className="pointer-events-none absolute -right-12 -top-10 opacity-[0.08]"
        />

        <div className="relative z-10">

          <div className="mb-5 flex items-center gap-3">

            <div
              style={{
                color,
                backgroundColor: `${color}20`,
              }}
              className="flex h-12 w-12 items-center justify-center rounded-xl"
            >

              <BookOpen size={25} />

            </div>

            <div>

              <p className="text-[10px] font-semibold uppercase tracking-widest text-khaki">

                {subject?.name ||
                  "KNOWLEDGE BASE"}

              </p>

              <p className="mt-1 text-[10px] text-cream/50">

                LESSON{" "}

                {String(topic.order).padStart(
                  2,
                  "0"
                )}

              </p>

            </div>

          </div>

          <h1 className="font-malayalam text-2xl font-bold leading-relaxed md:text-4xl">

            {topic.titleMl || topic.title}

          </h1>

          {topic.titleMl !== topic.title && (

            <p className="mt-3 text-sm text-cream/60">

              {topic.title}

            </p>

          )}

          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-cream/70">

            <span className="flex items-center gap-1.5">

              <Clock3 size={15} />

              {topic.estimatedMinutes} Minutes

            </span>

            <span className="rounded-md bg-olive/50 px-2.5 py-1 capitalize text-khaki">

              {topic.difficulty}

            </span>

            <span className="flex items-center gap-1.5">

              <GraduationCap size={16} />

              {topic.examTypes?.join(" / ")}

            </span>

          </div>

          {topic.description && (

            <p className="mt-5 max-w-2xl font-malayalam text-sm leading-relaxed text-cream/70">

              {topic.description}

            </p>

          )}

          {/* READING PROGRESS */}

          <div className="mt-7 border-t border-white/10 pt-5">

            <div className="mb-3 flex items-center justify-between">

              <span className="text-xs text-cream/70">

                Reading Progress

              </span>

              <span className={`text-lg font-bold ${
                isCompleted
                  ? "text-green-400"
                  : "text-khaki"
              }`}>

                {readingProgress}%

              </span>

            </div>

            <ProgressBar
              value={readingProgress}
              completed={isCompleted}
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">

              <div
                role="status"
                className="flex items-center gap-1.5 text-[10px] text-cream/50"
              >

                {saveStatus === "saving" ? (

                  <>

                    <CloudUpload size={14} />

                    Saving progress...

                  </>

                ) : saveStatus === "error" ? (

                  <>

                    <CloudOff
                      size={14}
                      className="text-red-400"
                    />

                    <span className="text-red-400">
                      Progress not saved
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        void flushProgress()
                      }
                      className="ml-2 text-khaki underline"
                    >

                      Retry

                    </button>

                  </>

                ) : saveStatus === "saved" ? (

                  <>

                    <Cloud size={14} />

                    Progress saved

                  </>

                ) : (

                  <>

                    <Cloud size={14} />

                    Auto-save enabled

                  </>

                )}

              </div>

              {isCompleted && (

                <span className="flex items-center gap-1.5 text-xs font-medium text-green-400">

                  <CheckCircle2 size={15} />

                  Completed

                </span>

              )}

            </div>

          </div>

        </div>

      </section>

      {/* ==================================
          ACTION ERROR
      ================================== */}

      {(actionError || navigationError) && (

        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4"
        >

          <AlertCircle
            size={19}
            className="shrink-0 text-red-400"
          />

          <p className="text-xs leading-relaxed text-red-300">

            {actionError || navigationError}

          </p>

        </div>

      )}

      {/* ==================================
          SUCCESS NOTICE
      ================================== */}

      {notice && (

        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-green-500/15 bg-green-500/5 p-4"
        >

          <CheckCircle2
            size={19}
            className="shrink-0 text-green-400"
          />

          <p className="text-xs text-green-400">

            {notice}

          </p>

        </div>

      )}

      {/* ==================================
          START LEARNING
      ================================== */}

      {!isStarted && hasContent && (

        <section className="flex flex-wrap items-center gap-4 rounded-xl border border-khaki/15 bg-panel p-5">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-military text-khaki">

            <Play size={23} />

          </div>

          <div className="min-w-[150px] flex-1">

            <h2 className="text-sm font-semibold">

              Ready to Learn?

            </h2>

            <p className="mt-2 font-malayalam text-xs leading-relaxed text-muted">

              പഠനം ആരംഭിച്ച് നിങ്ങളുടെ
              progress track ചെയ്യാം.

            </p>

          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void beginLearning()
            }
            className="flex items-center gap-2 rounded-lg bg-khaki px-4 py-3 text-xs font-semibold text-olive disabled:opacity-50"
          >

            {starting ? (

              <LoaderCircle
                size={16}
                className="animate-spin"
              />

            ) : (

              <Play size={16} />

            )}

            Start Learning

          </button>

        </section>

      )}

      {/* ==================================
          LESSON TABS
      ================================== */}

      <section className="overflow-x-auto">

        <div
          role="tablist"
          aria-label="Lesson sections"
          className="flex min-w-max gap-2 rounded-xl border border-white/5 bg-panel p-2"
        >

          {TABS.map((tab) => {

            const Icon = tab.icon;

            const active =
              activeTab === tab.id;

            return (

              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={busy || navigating}
                onClick={() =>
                  void changeTab(tab.id)
                }
                className={`flex items-center gap-2 rounded-lg px-4 py-3 text-xs font-medium transition disabled:opacity-60 ${
                  active
                    ? "bg-khaki text-olive"
                    : "text-muted hover:bg-military hover:text-khaki"
                }`}
              >

                <Icon size={16} />

                {tab.label}

              </button>

            );

          })}

        </div>

      </section>

      {/* ==================================
          LESSON CONTENT
      ================================== */}

      <section
        role="tabpanel"
        aria-label={
          TABS.find(
            (tab) => tab.id === activeTab
          )?.label
        }
        className="rounded-2xl border border-white/5 bg-panel p-5 md:p-9"
      >

        {activeTab === "lesson" && (

          <div ref={lessonRef}>

            <LessonContent
              content={topic.content ?? ""}
            />

          </div>

        )}

        {activeTab === "notes" && (

          <StudyList
            title="Short Notes"
            description="വേഗത്തിൽ ആവർത്തിച്ചു പഠിക്കാനുള്ള ചുരുക്കക്കുറിപ്പുകൾ."
            items={topic.shortNotes ?? []}
            icon={FileText}
          />

        )}

        {activeTab === "points" && (

          <StudyList
            title="Key Points"
            description="ഈ പാഠത്തിലെ പ്രധാന ആശയങ്ങൾ."
            items={topic.keyPoints ?? []}
            icon={ListChecks}
          />

        )}

        {activeTab === "facts" && (

          <StudyList
            title="Important Facts"
            description="പരീക്ഷയ്ക്ക് ഓർത്തിരിക്കേണ്ട പ്രധാന വസ്തുതകൾ."
            items={topic.importantFacts ?? []}
            icon={Lightbulb}
          />

        )}

        {activeTab === "sources" && (

          <SourcesPanel
            sources={topic.sources ?? []}
          />

        )}

      </section>

      {/* ==================================
          MITHRA AI
      ================================== */}

      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-khaki/15 bg-military p-5">

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-khaki text-olive">

          <BrainCircuit size={26} />

        </div>

        <div className="min-w-[150px] flex-1">

          <h2 className="font-semibold">

            Ask Mithra AI

          </h2>

          <p className="mt-2 font-malayalam text-xs leading-relaxed text-cream/70">

            ഈ പാഠത്തെക്കുറിച്ച് സംശയമുണ്ടോ?
            Mithra നിങ്ങളെ സഹായിക്കും.

          </p>

        </div>

        <button
          type="button"
          disabled={busy || navigating}
          onClick={() =>
            void navigateSafely(
              `/mithra?topicId=${encodeURIComponent(topicId)}`
            )
          }
          className="flex items-center gap-2 rounded-lg bg-khaki px-4 py-3 text-xs font-semibold text-olive disabled:opacity-50"
        >

          Ask Mithra

          <ArrowUpRight size={16} />

        </button>

      </section>

      {/* ==================================
          LESSON COMPLETION
      ================================== */}

      {isStarted && hasContent && (

        <section className="rounded-2xl border border-white/5 bg-panel p-5 md:p-6">

          {isCompleted ? (

            <div className="text-center">

              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 text-green-400">

                <CheckCircle2 size={34} />

              </div>

              <h2 className="font-heading text-2xl font-bold text-green-400">

                Lesson Completed

              </h2>

              <p className="mt-3 font-malayalam text-xs leading-relaxed text-muted">

                ലക്ഷ്യത്തിലേക്ക് ഒരു ചുവടുകൂടി.

              </p>

              <button
                type="button"
                disabled={busy || navigating}
                onClick={() =>
                  void changeCompletion(false)
                }
                className="mx-auto mt-5 flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-xs text-muted transition hover:border-khaki/30 hover:text-khaki disabled:opacity-50"
              >

                {updatingCompletion ? (

                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />

                ) : (

                  <RotateCcw size={16} />

                )}

                Undo Completion

              </button>

            </div>

          ) : (

            <div>

              <h2 className="font-semibold">

                Finished This Lesson?

              </h2>

              <p className="mt-2 font-malayalam text-xs leading-relaxed text-muted">

                പാഠം പഠിച്ചുകഴിഞ്ഞാൽ
                completed ആയി mark ചെയ്യുക.

              </p>

              <button
                type="button"
                disabled={busy || navigating}
                onClick={() => {

                  if (
                    readingProgress < 80 &&
                    !window.confirm(
                      "You have not reached 80% reading progress. Mark this lesson as completed?"
                    )
                  ) {

                    return;

                  }

                  void changeCompletion(true);

                }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-khaki px-5 py-4 text-sm font-semibold text-olive transition hover:brightness-110 disabled:opacity-50"
              >

                {updatingCompletion ? (

                  <LoaderCircle
                    size={19}
                    className="animate-spin"
                  />

                ) : (

                  <CheckCircle2 size={19} />

                )}

                Mark as Completed

              </button>

            </div>

          )}

        </section>

      )}

      {/* ==================================
          PREVIOUS & NEXT LESSON
      ================================== */}

      <section className="grid grid-cols-2 gap-3">

        <NavigationCard
          direction="previous"
          topic={
            topic.navigation?.previousTopic ??
            null
          }
          disabled={busy || navigating}
          onNavigate={(id) =>
            void navigateSafely(
              `/knowledge/topic/${id}`
            )
          }
        />

        <NavigationCard
          direction="next"
          topic={
            topic.navigation?.nextTopic ??
            null
          }
          disabled={busy || navigating}
          onNavigate={(id) =>
            void navigateSafely(
              `/knowledge/topic/${id}`
            )
          }
        />

      </section>

      {/* ==================================
          BACK TO SUBJECT
      ================================== */}

      <button
        type="button"
        disabled={busy || navigating}
        onClick={() =>
          void navigateSafely(subjectPath)
        }
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/5 bg-panel p-4 text-xs font-medium text-muted transition hover:text-khaki disabled:opacity-50"
      >

        <LibraryBig size={17} />

        View All Subject Topics

      </button>

      {/* ==================================
          FOOTER
      ================================== */}

      <footer className="py-3 text-center text-[10px] tracking-widest text-muted">

        EVERY LESSON. ONE STEP CLOSER.

      </footer>

    </motion.div>

  );

}