import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock3,
  Circle,
  Search,
  X,
  RefreshCw,
  LoaderCircle,
  LockKeyhole,
  AlertCircle,
  Landmark,
  Globe,
  Scale,
  FlaskConical,
  Brain,
  Calculator,
  Languages,
  Newspaper,
  Shield,
  Puzzle,
  ChartNoAxesCombined,
  SlidersHorizontal,
  LibraryBig,
  ChevronDown,
  GraduationCap,
  Play,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import {
  Link,
  useParams,
} from "react-router-dom";

import { motion } from "motion/react";

import useSubject from "../hooks/useSubject";

import type {
  DifficultyFilter,
  StatusFilter,
  AvailabilityFilter,
} from "../hooks/useSubject";

import type {
  TopicWithProgress,
  LearningStatus,
} from "../types/knowledge";

// ========================================
// SUBJECT ICONS
// ========================================

const SUBJECT_ICONS: Record<
  string,
  LucideIcon
> = {
  Landmark,
  Globe,
  Scale,
  FlaskConical,
  Brain,
  Calculator,
  Languages,
  Newspaper,
  Shield,
  Puzzle,
  ChartNoAxesCombined,
  BookOpen,
};

// ========================================
// LEARNING STATUS
// ========================================

const STATUS_CONFIG: Record<
  LearningStatus,
  {
    label: string;
    icon: LucideIcon;
    color: string;
  }
> = {

  "not-started": {
    label: "Not Started",
    icon: Circle,
    color: "text-muted",
  },

  "in-progress": {
    label: "In Progress",
    icon: Clock3,
    color: "text-khaki",
  },

  completed: {
    label: "Completed",
    icon: CheckCircle2,
    color: "text-green-400",
  },

};

// ========================================
// DIFFICULTY COLORS
// ========================================

const DIFFICULTY_COLORS: Record<
  string,
  string
> = {

  beginner:
    "bg-green-500/10 text-green-400",

  intermediate:
    "bg-amber-500/10 text-amber-400",

  advanced:
    "bg-red-500/10 text-red-400",

};

// ========================================
// PROGRESS BAR
// ========================================

function ProgressBar({
  percentage,
  color = "#C3B091",
}: {
  percentage: number;
  color?: string;
}) {

  const value = Math.max(
    0,
    Math.min(100, percentage)
  );

  return (

    <div
      role="progressbar"
      aria-label="Learning progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="h-1.5 overflow-hidden rounded-full bg-military"
    >

      <motion.div
        initial={{ width: 0 }}
        animate={{
          width: `${value}%`,
        }}
        transition={{
          duration: 0.5,
        }}
        style={{
          backgroundColor: color,
        }}
        className="h-full rounded-full"
      />

    </div>

  );
}

// ========================================
// STAT CARD
// ========================================

function StatCard({
  label,
  value,
  icon: Icon,
  color = "#C3B091",
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  color?: string;
}) {

  return (

    <article className="rounded-xl border border-white/5 bg-panel p-4 md:p-5">

      <div
        style={{
          color,
          backgroundColor: `${color}15`,
        }}
        className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg"
      >

        <Icon size={20} />

      </div>

      <h3 className="text-xl font-bold md:text-2xl">
        {value}
      </h3>

      <p className="mt-2 text-xs text-muted">
        {label}
      </p>

    </article>

  );
}

// ========================================
// FILTER SELECT
// ========================================

function FilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: {
    value: T;
    label: string;
  }[];
  onChange: (value: T) => void;
}) {

  return (

    <div className="min-w-0">

      <label className="mb-2 block text-[10px] font-medium uppercase tracking-wider text-muted">
        {label}
      </label>

      <div className="relative">

        <select
          value={value}
          aria-label={label}
          onChange={(event) =>
            onChange(
              event.target.value as T
            )
          }
          className="w-full appearance-none rounded-lg border border-white/5 bg-olive/70 py-3 pl-3 pr-9 text-xs text-cream outline-none transition focus:border-khaki/40"
        >

          {options.map((option) => (

            <option
              key={option.value}
              value={option.value}
              className="bg-panel text-cream"
            >

              {option.label}

            </option>

          ))}

        </select>

        <ChevronDown
          size={15}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
        />

      </div>

    </div>

  );
}

// ========================================
// TOPIC CARD
// ========================================

function TopicCard({
  topic,
  color,
  updating,
  disabled,
  onBookmark,
}: {
  topic: TopicWithProgress;
  color: string;
  updating: boolean;
  disabled: boolean;
  onBookmark: () => void;
}) {

  const progress =
    topic.learningProgress;

  const statusConfig =
    STATUS_CONFIG[progress.status];

  const StatusIcon =
    statusConfig.icon;

  const isCompleted =
    progress.status === "completed";

  return (

    <motion.article
      layout
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`group rounded-xl border p-4 transition md:p-5 ${
        isCompleted
          ? "border-green-500/15 bg-panel"
          : "border-white/5 bg-panel hover:border-khaki/20"
      }`}
    >

      {/* TOPIC INFORMATION */}

      <div className="flex items-start gap-3 md:gap-4">

        <div
          style={{
            color,
            backgroundColor: `${color}15`,
          }}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-heading text-lg font-bold"
        >

          {isCompleted ? (

            <CheckCircle2
              size={22}
              className="text-green-400"
            />

          ) : (

            String(topic.order).padStart(
              2,
              "0"
            )

          )}

        </div>

        <div className="min-w-0 flex-1">

          <h3 className="break-words font-malayalam text-sm font-medium leading-relaxed md:text-base">

            {topic.titleMl ||
              topic.title}

          </h3>

          {topic.titleMl !== topic.title && (

            <p className="mt-1 text-xs text-muted">
              {topic.title}
            </p>

          )}

          <div className="mt-3 flex flex-wrap items-center gap-2 md:gap-3">

            <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">

              <Clock3 size={13} />

              {topic.estimatedMinutes} min

            </span>

            <span
              className={`rounded-md px-2 py-1 text-[10px] font-medium capitalize ${
                DIFFICULTY_COLORS[
                  topic.difficulty
                ] ?? "text-muted"
              }`}
            >

              {topic.difficulty}

            </span>

            {topic.examTypes?.map(
              (exam) => (

                <span
                  key={exam}
                  className="rounded-md border border-white/5 px-2 py-1 text-[9px] text-muted"
                >

                  {exam}

                </span>

              )
            )}

          </div>

        </div>

        {/* BOOKMARK BUTTON */}

        <button
          type="button"
          onClick={onBookmark}
          disabled={disabled}
          aria-pressed={
            progress.isBookmarked
          }
          aria-label={
            progress.isBookmarked
              ? "Remove bookmark"
              : "Bookmark topic"
          }
          title={
            progress.isBookmarked
              ? "Remove bookmark"
              : "Bookmark topic"
          }
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition disabled:opacity-50 ${
            progress.isBookmarked
              ? "border-khaki/20 bg-khaki/10 text-khaki"
              : "border-white/5 text-muted hover:bg-military hover:text-khaki"
          }`}
        >

          {updating ? (

            <LoaderCircle
              size={17}
              className="animate-spin"
            />

          ) : progress.isBookmarked ? (

            <BookmarkCheck
              size={18}
              fill="currentColor"
              fillOpacity={0.15}
            />

          ) : (

            <Bookmark size={18} />

          )}

        </button>

      </div>

      {/* READING PROGRESS */}

      {progress.status !==
        "not-started" && (

          <div className="mt-4">

            <div className="mb-2 flex justify-between text-[10px] text-muted">

              <span>
                Reading Progress
              </span>

              <span
                className={
                  isCompleted
                    ? "text-green-400"
                    : "text-khaki"
                }
              >

                {progress.readingProgress}%

              </span>

            </div>

            <ProgressBar
              percentage={
                progress.readingProgress
              }
              color={
                isCompleted
                  ? "#4ADE80"
                  : color
              }
            />

          </div>

        )}

      {/* TOPIC FOOTER */}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-4">

        <div
          className={`flex items-center gap-1.5 text-[10px] font-medium ${statusConfig.color}`}
        >

          <StatusIcon size={14} />

          {statusConfig.label}

        </div>

        {topic.isAvailable ? (

          <Link
            to={`/knowledge/topic/${topic._id}`}
            className="inline-flex items-center gap-2 rounded-lg bg-khaki/10 px-3 py-2 text-[11px] font-semibold text-khaki transition hover:bg-khaki hover:text-olive"
          >

            {isCompleted
              ? "Revise Lesson"
              : progress.status ===
                  "in-progress"
                ? "Resume Lesson"
                : "Start Learning"}

            <ArrowRight size={14} />

          </Link>

        ) : (

          <div className="flex items-center gap-1.5 text-[10px] text-muted">

            <LockKeyhole size={13} />

            Coming Soon

          </div>

        )}

      </div>

    </motion.article>

  );
}

// ========================================
// CONTINUE LEARNING CARD
// ========================================

function ContinueCard({
  topic,
  color,
  resume,
}: {
  topic: TopicWithProgress;
  color: string;
  resume: boolean;
}) {

  return (

    <section className="relative overflow-hidden rounded-2xl border border-khaki/15 bg-military p-5 md:p-6">

      <BookOpen
        size={180}
        strokeWidth={0.6}
        className="pointer-events-none absolute -right-6 -top-8 text-khaki/5"
      />

      <div className="relative z-10">

        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-khaki">

          {resume ? (

            <Clock3 size={15} />

          ) : (

            <Play size={15} />

          )}

          {resume
            ? "Continue Learning"
            : "Recommended Next Lesson"}

        </div>

        <h2 className="mt-3 font-malayalam text-base font-semibold leading-relaxed md:text-lg">

          {topic.titleMl ||
            topic.title}

        </h2>

        <p className="mt-2 text-xs text-cream/60">

          {topic.estimatedMinutes} minutes
          {" • "}
          <span className="capitalize">
            {topic.difficulty}
          </span>

        </p>

        {resume && (

          <div className="mt-5 max-w-xl">

            <div className="mb-2 flex justify-between text-xs">

              <span className="text-cream/60">
                Reading Progress
              </span>

              <span className="text-khaki">

                {topic.learningProgress
                  .readingProgress}%

              </span>

            </div>

            <ProgressBar
              percentage={
                topic.learningProgress
                  .readingProgress
              }
              color={color}
            />

          </div>

        )}

        <Link
          to={`/knowledge/topic/${topic._id}`}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-khaki px-4 py-3 text-xs font-semibold text-olive transition hover:brightness-110"
        >

          {resume
            ? "Resume Lesson"
            : "Start Learning"}

          <ArrowRight size={16} />

        </Link>

      </div>

    </section>

  );
}

// ========================================
// MAIN SUBJECT DETAILS PAGE
// ========================================

export default function SubjectDetails() {

  const { slug = "" } = useParams();

  const {
    subject,
    overview,

    topics,
    filteredTopics,

    continueTopic,
    nextTopic,

    query,
    setQuery,

    difficulty,
    setDifficulty,

    status,
    setStatus,

    availability,
    setAvailability,

    hasActiveFilters,
    resetFilters,

    loading,
    refreshing,

    error,
    actionError,
    notice,

    updatingBookmark,
    toggleBookmark,

    refresh,
  } = useSubject(slug);

  // ======================================
  // LOADING SCREEN
  // ======================================

  if (loading) {

    return (

      <div className="space-y-6">

        <div className="h-5 w-40 animate-pulse rounded bg-military" />

        <div className="h-56 animate-pulse rounded-2xl bg-military" />

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">

          {Array.from({
            length: 4,
          }).map((_, index) => (

            <div
              key={index}
              className="h-32 animate-pulse rounded-xl bg-panel"
            />

          ))}

        </div>

        {Array.from({
          length: 4,
        }).map((_, index) => (

          <div
            key={index}
            className="h-28 animate-pulse rounded-xl bg-panel"
          />

        ))}

      </div>

    );

  }

  // ======================================
  // ERROR SCREEN
  // ======================================

  if (!subject || !overview) {

    return (

      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">

        <AlertCircle
          size={48}
          strokeWidth={1.3}
          className="mb-5 text-khaki"
        />

        <h1 className="font-heading text-3xl font-bold">
          Subject Unavailable
        </h1>

        <p className="mt-3 max-w-sm text-sm text-muted">

          {error ||
            "Unable to load subject details."}

        </p>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={refreshing}
          className="mt-6 flex items-center gap-2 rounded-lg bg-khaki px-5 py-3 text-xs font-semibold text-olive disabled:opacity-50"
        >

          <RefreshCw
            size={16}
            className={
              refreshing
                ? "animate-spin"
                : ""
            }
          />

          Retry Connection

        </button>

        <Link
          to="/knowledge"
          className="mt-4 flex items-center gap-2 text-xs text-muted hover:text-khaki"
        >

          <ArrowLeft size={15} />

          Back to Knowledge Base

        </Link>

      </div>

    );

  }

  // ======================================
  // SUBJECT CONFIGURATION
  // ======================================

  const SubjectIcon =
    SUBJECT_ICONS[subject.icon] ??
    BookOpen;

  const color =
    /^#[0-9a-f]{6}$/i.test(
      subject.color
    )
      ? subject.color
      : "#C3B091";

  const stats = [

    {
      label: "Planned Topics",
      value: overview.totalTopics,
      icon: BookOpen,
      color,
    },

    {
      label: "Completed",
      value: overview.completedTopics,
      icon: CheckCircle2,
      color: "#4ADE80",
    },

    {
      label: "In Progress",
      value: overview.inProgressTopics,
      icon: Clock3,
      color: "#C3B091",
    },

    {
      label: "Bookmarked",
      value: overview.bookmarkedTopics,
      icon: Bookmark,
      color: "#D4AD70",
    },

  ];

  const recommendedTopic =
    continueTopic ?? nextTopic;

  // ======================================
  // MAIN UI
  // ======================================

  return (

    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >

      {/* ==================================
          BREADCRUMB
      ================================== */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex min-w-0 items-center gap-2 text-xs">

          <Link
            to="/knowledge"
            className="flex shrink-0 items-center gap-2 text-muted transition hover:text-khaki"
          >

            <ArrowLeft size={16} />

            Knowledge Base

          </Link>

          <span className="text-muted">
            /
          </span>

          <span className="truncate font-medium text-khaki">
            {subject.name}
          </span>

        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={
            refreshing ||
            updatingBookmark !== null
          }
          aria-label="Refresh subject"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/5 bg-panel text-khaki transition hover:bg-military disabled:opacity-50"
        >

          <RefreshCw
            size={16}
            className={
              refreshing
                ? "animate-spin"
                : ""
            }
          />

        </button>

      </div>

      {/* ==================================
          SUBJECT HERO
      ================================== */}

      <section className="relative overflow-hidden rounded-2xl border border-khaki/10 bg-military p-6 md:p-9">

        <SubjectIcon
          size={280}
          strokeWidth={0.5}
          style={{ color }}
          className="pointer-events-none absolute -right-10 -top-8 opacity-[0.08]"
        />

        <div className="relative z-10">

          <div className="flex items-center justify-between gap-3">

            <div
              style={{
                backgroundColor:
                  `${color}20`,
                color,
              }}
              className="flex h-14 w-14 items-center justify-center rounded-xl md:h-16 md:w-16"
            >

              <SubjectIcon size={32} />

            </div>

            <span
              style={{ color }}
              className="text-[10px] font-semibold uppercase tracking-wider"
            >

              {subject.priority} Priority

            </span>

          </div>

          <p className="mt-5 text-[10px] font-semibold tracking-[0.2em] text-khaki">
            KNOWLEDGE BASE • SUBJECT LIBRARY
          </p>

          <h1 className="mt-2 font-heading text-4xl font-bold md:text-6xl">

            {subject.name}

          </h1>

          <p
            style={{ color }}
            className="mt-3 font-malayalam text-base font-medium"
          >

            {subject.nameMl}

          </p>

          {subject.description && (

            <p className="mt-3 max-w-2xl font-malayalam text-xs leading-relaxed text-cream/70">

              {subject.description}

            </p>

          )}

          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-cream/60">

            <span className="flex items-center gap-2">

              <GraduationCap size={17} />

              CPO / APB

            </span>

            <span className="text-khaki/40">
              •
            </span>

            <span>
              TARGET 2027
            </span>

          </div>

        </div>

      </section>

      {/* ==================================
          API ERROR
      ================================== */}

      {(error || actionError) && (

        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4"
        >

          <AlertCircle
            size={19}
            className="shrink-0 text-red-400"
          />

          <p className="flex-1 text-xs text-red-300">

            {actionError || error}

          </p>

          {error && (

            <button
              type="button"
              onClick={() => void refresh()}
              disabled={
                refreshing ||
                updatingBookmark !== null
              }
              className="rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-300 disabled:opacity-50"
            >

              Retry

            </button>

          )}

        </div>

      )}

      {/* ==================================
          SUCCESS NOTICE
      ================================== */}

      {notice && (

        <motion.div
          role="status"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 rounded-xl border border-green-500/15 bg-green-500/5 p-4"
        >

          <CheckCircle2
            size={18}
            className="shrink-0 text-green-400"
          />

          <p className="text-xs text-green-400">
            {notice}
          </p>

        </motion.div>

      )}

      {/* ==================================
          SUBJECT STATISTICS
      ================================== */}

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">

        {stats.map((item) => (

          <StatCard
            key={item.label}
            label={item.label}
            value={item.value}
            icon={item.icon}
            color={item.color}
          />

        ))}

      </section>

      {/* ==================================
          SUBJECT PROGRESS
      ================================== */}

      <section className="rounded-2xl border border-white/5 bg-panel p-5 md:p-6">

        <div className="mb-5 flex items-center justify-between gap-3">

          <div>

            <h2 className="font-semibold">
              Subject Progress
            </h2>

            <p className="mt-2 text-xs text-muted">

              {overview.completedTopics} of{" "}
              {overview.totalTopics} planned topics completed

            </p>

          </div>

          <h3
            style={{ color }}
            className="text-3xl font-bold"
          >

            {overview.percentage}%

          </h3>

        </div>

        <ProgressBar
          percentage={overview.percentage}
          color={color}
        />

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-[10px] text-muted">

          <span className="flex items-center gap-1.5">

            <span className="h-1.5 w-1.5 rounded-full bg-green-400" />

            {overview.publishedTopics} Available

          </span>

          <span className="flex items-center gap-1.5">

            <span className="h-1.5 w-1.5 rounded-full bg-khaki" />

            {overview.inProgressTopics} In Progress

          </span>

          <span className="flex items-center gap-1.5">

            <span className="h-1.5 w-1.5 rounded-full bg-muted" />

            {overview.notStartedTopics} Not Started

          </span>

        </div>

      </section>

      {/* ==================================
          CONTINUE LEARNING
      ================================== */}

      {recommendedTopic && (

        <ContinueCard
          topic={recommendedTopic}
          color={color}
          resume={continueTopic !== null}
        />

      )}

      {/* ==================================
          SEARCH & FILTERS
      ================================== */}

      <section className="space-y-4 rounded-2xl border border-white/5 bg-panel p-4 md:p-5">

        {/* SEARCH */}

        <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-olive/50 px-4 py-3 transition focus-within:border-khaki/40">

          <Search
            size={19}
            className="shrink-0 text-khaki"
          />

          <input
            type="search"
            value={query}
            onChange={(event) =>
              setQuery(
                event.target.value
              )
            }
            placeholder={`Search ${subject.name.toLowerCase()} topics...`}
            aria-label="Search subject topics"
            maxLength={100}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
          />

          {query && (

            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="text-muted hover:text-khaki"
            >

              <X size={17} />

            </button>

          )}

        </div>

        {/* FILTER HEADER */}

        <div className="flex items-center justify-between gap-3">

          <div className="flex items-center gap-2 text-xs font-medium">

            <SlidersHorizontal
              size={16}
              className="text-khaki"
            />

            Filter Topics

          </div>

          {hasActiveFilters && (

            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] text-khaki hover:underline"
            >

              Reset Filters

            </button>

          )}

        </div>

        {/* FILTER OPTIONS */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

          <FilterSelect<DifficultyFilter>
            label="Difficulty"
            value={difficulty}
            onChange={setDifficulty}
            options={[
              {
                value: "all",
                label: "All Difficulties",
              },
              {
                value: "beginner",
                label: "Beginner",
              },
              {
                value: "intermediate",
                label: "Intermediate",
              },
              {
                value: "advanced",
                label: "Advanced",
              },
            ]}
          />

          <FilterSelect<StatusFilter>
            label="Learning Status"
            value={status}
            onChange={setStatus}
            options={[
              {
                value: "all",
                label: "All Status",
              },
              {
                value: "not-started",
                label: "Not Started",
              },
              {
                value: "in-progress",
                label: "In Progress",
              },
              {
                value: "completed",
                label: "Completed",
              },
              {
                value: "bookmarked",
                label: "Bookmarked",
              },
            ]}
          />

          <FilterSelect<AvailabilityFilter>
            label="Availability"
            value={availability}
            onChange={setAvailability}
            options={[
              {
                value: "all",
                label: "All Topics",
              },
              {
                value: "available",
                label: "Available",
              },
              {
                value: "upcoming",
                label: "Coming Soon",
              },
            ]}
          />

        </div>

      </section>

      {/* ==================================
          TOPIC LIST
      ================================== */}

      <section>

        <div className="mb-4 flex items-center justify-between gap-3">

          <div className="flex items-center gap-2">

            <LibraryBig
              size={18}
              className="text-khaki"
            />

            <h2 className="font-semibold">
              Study Topics
            </h2>

          </div>

          <span className="text-xs text-muted">

            {filteredTopics.length} of{" "}
            {topics.length} topics

          </span>

        </div>

        {filteredTopics.length > 0 ? (

          <div className="grid gap-3 xl:grid-cols-2">

            {filteredTopics.map(
              (topic) => (

                <TopicCard
                  key={topic._id}
                  topic={topic}
                  color={color}
                  updating={
                    updatingBookmark ===
                    topic._id
                  }
                  disabled={
                    updatingBookmark !== null
                  }
                  onBookmark={() =>
                    void toggleBookmark(
                      topic._id
                    )
                  }
                />

              )
            )}

          </div>

        ) : (

          <div className="rounded-2xl border border-dashed border-white/10 bg-panel p-10 text-center">

            <Search
              size={35}
              strokeWidth={1.4}
              className="mx-auto mb-4 text-khaki/60"
            />

            <h3 className="font-semibold">
              No Topics Found
            </h3>

            <p className="mt-2 font-malayalam text-xs leading-relaxed text-muted">
              തിരഞ്ഞെടുത്ത ഫിൽട്ടറുകൾക്ക് അനുയോജ്യമായ
              പഠനവിഷയങ്ങൾ ലഭ്യമല്ല.
            </p>

            {hasActiveFilters && (

              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-lg bg-military px-4 py-2.5 text-xs font-medium text-khaki"
              >

                Clear All Filters

              </button>

            )}

          </div>

        )}

      </section>

      {/* ==================================
          CONTENT AVAILABILITY
      ================================== */}

      {overview.publishedTopics === 0 && (

        <section className="flex items-start gap-3 rounded-xl border border-khaki/10 bg-military/50 p-4">

          <LockKeyhole
            size={20}
            className="mt-0.5 shrink-0 text-khaki"
          />

          <div>

            <h3 className="text-sm font-medium text-khaki">
              Learning Content Under Preparation
            </h3>

            <p className="mt-2 font-malayalam text-xs leading-relaxed text-muted">
              ഈ വിഷയത്തിലെ പഠനപാഠങ്ങൾ
              തയ്യാറാക്കിക്കൊണ്ടിരിക്കുകയാണ്.
              പരിശോധന പൂർത്തിയാക്കിയ പാഠങ്ങൾ
              പിന്നീട് ലഭ്യമാകും.
            </p>

          </div>

        </section>

      )}

      {/* ==================================
          BACK TO KNOWLEDGE BASE
      ================================== */}

      <Link
        to="/knowledge"
        className="flex items-center justify-between rounded-xl border border-white/5 bg-panel p-4 transition hover:border-khaki/20"
      >

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-military text-khaki">

            <LibraryBig size={20} />

          </div>

          <div>

            <h3 className="text-sm font-medium">
              Explore Other Subjects
            </h3>

            <p className="mt-1 text-[11px] text-muted">
              Back to Knowledge Base
            </p>

          </div>

        </div>

        <ArrowUpRight
          size={18}
          className="text-khaki"
        />

      </Link>

      {/* ==================================
          REFRESH STATUS
      ================================== */}

      {refreshing && (

        <div
          role="status"
          className="flex items-center justify-center gap-2 text-xs text-muted"
        >

          <LoaderCircle
            size={15}
            className="animate-spin text-khaki"
          />

          Synchronizing subject data...

        </div>

      )}

      {/* ==================================
          FOOTER
      ================================== */}

      <footer className="py-3 text-center text-[10px] tracking-widest text-muted">

        KNOWLEDGE. DISCIPLINE. SUCCESS.

      </footer>

    </motion.div>

  );
}