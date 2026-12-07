import { useState } from "react";

import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Search,
  X,
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  Layers,
  CheckCircle2,
  Clock3,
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
  AlertCircle,
  LoaderCircle,
  LockKeyhole,
  GraduationCap,
  LibraryBig,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { Link } from "react-router-dom";
import { motion } from "motion/react";

import useKnowledge from "../hooks/useKnowledge";

import type {
  SubjectLearningProgress,
  Topic,
  SubjectReference,
  LearningRecord,
} from "../types/knowledge";

// ========================================
// SUBJECT ICONS
// ========================================

const SUBJECT_ICONS: Record<string, LucideIcon> = {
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
// TABS
// ========================================

type KnowledgeTab =
  | "subjects"
  | "bookmarks"
  | "in-progress";

const TABS: {
  id: KnowledgeTab;
  label: string;
  icon: LucideIcon;
}[] = [
  {
    id: "subjects",
    label: "All Subjects",
    icon: LibraryBig,
  },
  {
    id: "bookmarks",
    label: "Bookmarks",
    icon: Bookmark,
  },
  {
    id: "in-progress",
    label: "In Progress",
    icon: Clock3,
  },
];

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
  loading,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  loading: boolean;
}) {

  return (
    <article className="rounded-xl border border-white/5 bg-panel p-4 md:p-5">

      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-military text-khaki">

        <Icon size={20} />

      </div>

      {loading ? (

        <div className="h-7 w-16 animate-pulse rounded bg-military" />

      ) : (

        <h3 className="text-2xl font-bold">
          {value}
        </h3>

      )}

      <p className="mt-2 text-xs text-muted">
        {label}
      </p>

    </article>
  );
}

// ========================================
// SUBJECT CARD
// ========================================

function SubjectCard({
  subject,
}: {
  subject: SubjectLearningProgress;
}) {

  const Icon =
    SUBJECT_ICONS[subject.icon] ??
    BookOpen;

  const color =
    /^#[0-9a-f]{6}$/i.test(subject.color)
      ? subject.color
      : "#C3B091";

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="h-full"
    >

      <Link
        to={`/knowledge/${subject.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/5 bg-panel p-5 transition hover:border-khaki/30"
      >

        <Icon
          size={130}
          strokeWidth={0.7}
          style={{ color }}
          className="pointer-events-none absolute -right-6 top-10 opacity-[0.04]"
        />

        <div className="relative z-10">

          {/* TOP ROW */}

          <div className="mb-5 flex items-start justify-between">

            <div
              style={{
                backgroundColor: `${color}18`,
                color,
              }}
              className="flex h-12 w-12 items-center justify-center rounded-xl"
            >

              <Icon size={25} />

            </div>

            <ArrowUpRight
              size={18}
              className="text-muted transition group-hover:text-khaki"
            />

          </div>

          {/* SUBJECT TITLE */}

          <h3 className="text-base font-semibold md:text-lg">
            {subject.name}
          </h3>

          <p className="mt-2 font-malayalam text-xs leading-relaxed text-muted">
            {subject.nameMl}
          </p>

          {/* PRIORITY */}

          {subject.priority === "high" && (

            <div className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-khaki">

              <span className="h-1.5 w-1.5 rounded-full bg-khaki" />

              High Priority

            </div>

          )}

        </div>

        {/* SUBJECT STATISTICS */}

        <div className="relative z-10 mt-auto pt-6">

          <div className="border-t border-white/5 pt-4">

            <div className="mb-3 flex items-center justify-between gap-2 text-xs">

              <span className="text-muted">
                {subject.totalTopics} Topics
              </span>

              <span
                style={{ color }}
                className="font-semibold"
              >
                {subject.percentage}%
              </span>

            </div>

            <ProgressBar
              percentage={subject.percentage}
              color={color}
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted">

              <span>
                {subject.completedTopics} completed
              </span>

              <span>
                {subject.publishedTopics} available
              </span>

            </div>

          </div>

        </div>

      </Link>

    </motion.div>
  );
}

// ========================================
// TOPIC CARD
// ========================================

function TopicCard({
  topic,
  subject,
  bookmarked,
  readingProgress,
  updating,
  disabled,
  onBookmark,
}: {
  topic: Topic;
  subject?: SubjectReference;
  bookmarked: boolean;
  readingProgress?: number;
  updating: boolean;
  disabled: boolean;
  onBookmark: () => void;
}) {

  const subjectInfo =
    subject ??
    (
      typeof topic.subject === "object"
        ? topic.subject
        : undefined
    );

  const isAvailable =
    topic.status === "published" &&
    topic.verificationStatus === "verified";

  return (
    <article className="rounded-xl border border-white/5 bg-panel p-4 transition hover:border-khaki/20">

      <div className="flex items-start gap-3">

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-military text-khaki">

          {isAvailable ? (
            <BookOpen size={21} />
          ) : (
            <LockKeyhole size={19} />
          )}

        </div>

        <div className="min-w-0 flex-1">

          <p className="text-[10px] font-medium uppercase tracking-wider text-khaki">

            {subjectInfo?.name ?? "Study Topic"}

          </p>

          <h3 className="mt-2 break-words font-malayalam text-sm font-medium leading-relaxed">

            {topic.titleMl || topic.title}

          </h3>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-muted">

            <span className="flex items-center gap-1">

              <Clock3 size={12} />

              {topic.estimatedMinutes} min

            </span>

            <span className="capitalize">
              {topic.difficulty}
            </span>

            <span
              className={
                isAvailable
                  ? "text-green-400"
                  : "text-khaki/70"
              }
            >

              {isAvailable
                ? "Available"
                : "Coming Soon"}

            </span>

          </div>

        </div>

        <button
          type="button"
          onClick={onBookmark}
          disabled={disabled}
          aria-pressed={bookmarked}
          aria-label={
            bookmarked
              ? "Remove bookmark"
              : "Bookmark topic"
          }
          title={
            bookmarked
              ? "Remove bookmark"
              : "Bookmark topic"
          }
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/5 text-khaki transition hover:bg-military disabled:opacity-50"
        >

          {updating ? (

            <LoaderCircle
              size={17}
              className="animate-spin"
            />

          ) : bookmarked ? (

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

      {readingProgress !== undefined && (

        <div className="mt-4">

          <div className="mb-2 flex justify-between text-[10px] text-muted">

            <span>Reading Progress</span>

            <span className="text-khaki">
              {readingProgress}%
            </span>

          </div>

          <ProgressBar
            percentage={readingProgress}
          />

        </div>

      )}

      {isAvailable && (

        <Link
          to={`/knowledge/topic/${topic._id}`}
          className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-khaki"
        >

          {readingProgress !== undefined
            ? "Resume Lesson"
            : "Open Lesson"}

          <ArrowRight size={14} />

        </Link>

      )}

    </article>
  );
}

// ========================================
// CONTINUE LEARNING CARD
// ========================================

function ContinueLearningCard({
  record,
}: {
  record: LearningRecord;
}) {

  return (
    <section className="relative overflow-hidden rounded-2xl border border-khaki/15 bg-military p-5 md:p-6">

      <BookOpen
        size={180}
        strokeWidth={0.6}
        className="pointer-events-none absolute -right-6 -top-8 text-khaki/5"
      />

      <div className="relative z-10">

        <div className="mb-4 flex items-center gap-2 text-xs font-medium text-khaki">

          <Clock3 size={15} />

          CONTINUE LEARNING

        </div>

        <p className="text-xs text-cream/60">
          {record.subject.name}
        </p>

        <h2 className="mt-2 font-malayalam text-lg font-semibold leading-relaxed">

          {record.topic.titleMl ||
            record.topic.title}

        </h2>

        <div className="mt-5 max-w-xl">

          <div className="mb-2 flex justify-between text-xs">

            <span className="text-cream/60">
              Reading Progress
            </span>

            <span className="text-khaki">
              {record.readingProgress}%
            </span>

          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-olive">

            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${record.readingProgress}%`,
              }}
              className="h-full rounded-full bg-khaki"
            />

          </div>

        </div>

        <Link
          to={`/knowledge/topic/${record.topic._id}`}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-khaki px-4 py-3 text-xs font-semibold text-olive transition hover:brightness-110"
        >

          Resume Lesson

          <ArrowRight size={16} />

        </Link>

      </div>

    </section>
  );
}

// ========================================
// EMPTY STATE
// ========================================

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {

  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-panel p-10 text-center">

      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-military text-khaki">

        <Icon size={27} />

      </div>

      <h3 className="font-semibold">
        {title}
      </h3>

      <p className="mx-auto mt-2 max-w-sm font-malayalam text-xs leading-relaxed text-muted">
        {description}
      </p>

    </div>
  );
}

// ========================================
// MAIN KNOWLEDGE BASE
// ========================================

export default function KnowledgeBase() {

  const [activeTab, setActiveTab] =
    useState<KnowledgeTab>("subjects");

  const {
    overview,
    subjects,
    filteredSubjects,

    bookmarks,
    bookmarkedIds,

    continueLearning,
    inProgressLessons,

    query,
    setQuery,

    searchResults,
    searching,
    searchError,

    loading,
    refreshing,
    error,
    actionError,

    updatingBookmark,
    toggleBookmark,
    refresh,
  } = useKnowledge();

  const isSearching =
    query.trim().length >= 2;

  const stats = [
    {
      label: "Total Subjects",
      value: overview?.totalSubjects ?? "—",
      icon: Layers,
    },
    {
      label: "Planned Topics",
      value: overview?.totalTopics ?? "—",
      icon: BookOpen,
    },
    {
      label: "Completed Lessons",
      value: overview?.completedTopics ?? "—",
      icon: CheckCircle2,
    },
    {
      label: "Bookmarked",
      value: overview?.bookmarkedTopics ?? "—",
      icon: Bookmark,
    },
  ];

  const changeTab = (
    tab: KnowledgeTab
  ) => {
    setActiveTab(tab);
    setQuery("");
  };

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
          HERO SECTION
      ================================== */}

      <section className="relative overflow-hidden rounded-2xl border border-khaki/10 bg-military p-6 md:p-9">

        <LibraryBig
          size={260}
          strokeWidth={0.6}
          className="pointer-events-none absolute -right-10 -top-8 text-khaki/10"
        />

        <div className="relative z-10">

          <div className="flex items-center justify-between gap-3">

            <p className="text-[10px] font-semibold tracking-[0.2em] text-khaki">
              MISSION KHAKI • LEARNING SYSTEM
            </p>

            <button
              type="button"
              onClick={() => void refresh()}
              disabled={
                loading ||
                refreshing ||
                updatingBookmark !== null
              }
              aria-label="Refresh knowledge base"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-khaki/20 text-khaki transition hover:bg-olive/30 disabled:opacity-50"
            >

              <RefreshCw
                size={17}
                className={
                  refreshing || loading
                    ? "animate-spin"
                    : ""
                }
              />

            </button>

          </div>

          <h1 className="mt-3 font-heading text-4xl font-bold md:text-6xl">
            Knowledge Base
          </h1>

          <p className="mt-3 font-malayalam text-sm leading-relaxed text-cream/80">
            അറിവിലൂടെ ലക്ഷ്യത്തിലേക്ക്
          </p>

          <p className="mt-2 text-sm text-cream/60">
            Learn. Revise. Conquer.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-khaki">

            <GraduationCap size={18} />

            <span>
              CPO / APB • TARGET 2027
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
            size={20}
            className="shrink-0 text-red-400"
          />

          <p className="flex-1 text-xs text-red-300">
            {actionError || error}
          </p>

          {error && (

            <button
              type="button"
              onClick={() => void refresh()}
              disabled={refreshing}
              className="rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-300"
            >
              Retry
            </button>

          )}

        </div>

      )}

      {/* ==================================
          LEARNING STATISTICS
      ================================== */}

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">

        {stats.map((stat) => (

          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            loading={loading}
          />

        ))}

      </section>

      {/* ==================================
          OVERALL LEARNING PROGRESS
      ================================== */}

      {overview && (

        <section className="rounded-2xl border border-white/5 bg-panel p-5">

          <div className="mb-4 flex items-center justify-between gap-3">

            <div>

              <h2 className="text-sm font-semibold">
                Overall Learning Progress
              </h2>

              <p className="mt-2 text-xs text-muted">

                {overview.completedTopics} of{" "}
                {overview.totalTopics} planned topics completed

              </p>

            </div>

            <h3 className="text-2xl font-bold text-khaki">
              {overview.overallPercentage}%
            </h3>

          </div>

          <ProgressBar
            percentage={
              overview.overallPercentage
            }
          />

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[10px] text-muted">

            <span>
              {overview.publishedTopics} available lessons
            </span>

            <span>
              {overview.inProgressTopics} in progress
            </span>

            <span>
              {overview.notStartedTopics} not started
            </span>

          </div>

        </section>

      )}

      {/* ==================================
          CONTINUE LEARNING
      ================================== */}

      {continueLearning &&
        !query.trim() && (

          <ContinueLearningCard
            record={continueLearning}
          />

        )}

      {/* ==================================
          SEARCH BAR
      ================================== */}

      <section className="space-y-4">

        <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-panel px-4 py-3 transition focus-within:border-khaki/40">

          <Search
            size={20}
            className="shrink-0 text-khaki"
          />

          <input
            type="search"
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
            placeholder="Search subjects or topics..."
            aria-label="Search subjects or topics"
            maxLength={100}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
          />

          {searching && (

            <LoaderCircle
              size={17}
              className="animate-spin text-khaki"
            />

          )}

          {query && (

            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="text-muted hover:text-khaki"
            >

              <X size={18} />

            </button>

          )}

        </div>

        {/* TABS */}

        <div className="flex flex-wrap gap-2">

          {TABS.map((tab) => {

            const Icon = tab.icon;

            const active =
              activeTab === tab.id &&
              !query.trim();

            return (

              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  changeTab(tab.id)
                }
                aria-pressed={active}
                className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-xs font-medium transition ${
                  active
                    ? "border-khaki bg-khaki text-olive"
                    : "border-white/5 bg-panel text-muted hover:border-khaki/30 hover:text-khaki"
                }`}
              >

                <Icon size={15} />

                {tab.label}

                {tab.id === "bookmarks" && (

                  <span>
                    ({bookmarks.length})
                  </span>

                )}

                {tab.id === "in-progress" && (

                  <span>
                    ({inProgressLessons.length})
                  </span>

                )}

              </button>

            );
          })}

        </div>

      </section>

      {/* ==================================
          LOADING STATE
      ================================== */}

      {loading ? (

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">

          {Array.from({ length: 8 }).map(
            (_, index) => (

              <div
                key={index}
                className="animate-pulse space-y-4 rounded-2xl border border-white/5 bg-panel p-5"
              >

                <div className="h-12 w-12 rounded-xl bg-military" />

                <div className="h-4 w-24 rounded bg-military" />

                <div className="h-3 w-20 rounded bg-military" />

                <div className="h-1.5 rounded-full bg-military" />

              </div>

            )
          )}

        </section>

      ) : query.trim() ? (

        /* ==================================
           SEARCH RESULTS
        ================================== */

        <section className="space-y-6">

          <div className="flex items-center justify-between">

            <h2 className="font-semibold">
              Search Results
            </h2>

            <span className="text-xs text-muted">
              {filteredSubjects.length} subjects
            </span>

          </div>

          {filteredSubjects.length > 0 && (

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">

              {filteredSubjects.map(
                (subject) => (

                  <SubjectCard
                    key={subject._id}
                    subject={subject}
                  />

                )
              )}

            </div>

          )}

          {isSearching && (

            <div className="space-y-3">

              <div className="flex items-center justify-between">

                <h3 className="text-sm font-semibold">
                  Matching Topics
                </h3>

                <span className="text-xs text-muted">

                  {searching
                    ? "Searching..."
                    : `${searchResults.length} results`}

                </span>

              </div>

              {searchError && (

                <p
                  role="alert"
                  className="text-xs text-red-400"
                >
                  {searchError}
                </p>

              )}

              {searching ? (

                <div className="flex items-center justify-center gap-2 py-10 text-xs text-muted">

                  <LoaderCircle
                    size={18}
                    className="animate-spin text-khaki"
                  />

                  Searching learning library...

                </div>

              ) : searchResults.length > 0 ? (

                <div className="grid gap-3 lg:grid-cols-2">

                  {searchResults.map(
                    (topic) => (

                      <TopicCard
                        key={topic._id}
                        topic={topic}
                        bookmarked={
                          bookmarkedIds.has(
                            topic._id
                          )
                        }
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

              ) : !searchError ? (

                <EmptyState
                  icon={Search}
                  title="No Matching Topics"
                  description="മറ്റൊരു വാക്ക് ഉപയോഗിച്ച് തിരയുക."
                />

              ) : null}

            </div>

          )}

          {!isSearching && (

            <p className="text-xs text-muted">
              Enter at least 2 characters to search topics.
            </p>

          )}

        </section>

      ) : activeTab === "subjects" ? (

        /* ==================================
           ALL SUBJECTS
        ================================== */

        <section>

          <div className="mb-4 flex items-center justify-between">

            <h2 className="font-semibold">
              Explore Subjects
            </h2>

            <span className="text-xs text-muted">
              {subjects.length} Subjects
            </span>

          </div>

          {subjects.length > 0 ? (

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">

              {subjects.map((subject) => (

                <SubjectCard
                  key={subject._id}
                  subject={subject}
                />

              ))}

            </div>

          ) : (

            <EmptyState
              icon={LibraryBig}
              title={
                error
                  ? "Subjects Unavailable"
                  : "No Subjects Available"
              }
              description="പഠനവിഷയങ്ങൾ ലഭ്യമല്ല. വീണ്ടും ശ്രമിക്കുക."
            />

          )}

        </section>

      ) : activeTab === "bookmarks" ? (

        /* ==================================
           BOOKMARKS
        ================================== */

        <section>

          <div className="mb-4 flex items-center justify-between">

            <h2 className="font-semibold">
              Saved Topics
            </h2>

            <span className="text-xs text-muted">
              {bookmarks.length} saved
            </span>

          </div>

          {bookmarks.length > 0 ? (

            <div className="grid gap-3 lg:grid-cols-2">

              {bookmarks.map((record) => (

                <TopicCard
                  key={record.topic._id}
                  topic={record.topic}
                  subject={record.subject}
                  bookmarked={true}
                  readingProgress={
                    record.status !== "not-started"
                      ? record.readingProgress
                      : undefined
                  }
                  updating={
                    updatingBookmark ===
                    record.topic._id
                  }
                  disabled={
                    updatingBookmark !== null
                  }
                  onBookmark={() =>
                    void toggleBookmark(
                      record.topic._id
                    )
                  }
                />

              ))}

            </div>

          ) : (

            <EmptyState
              icon={Bookmark}
              title="No Bookmarks Yet"
              description="പ്രധാനപ്പെട്ട പഠനവിഷയങ്ങൾ ബുക്ക്മാർക്ക് ചെയ്ത് പിന്നീട് എളുപ്പത്തിൽ പഠിക്കാം."
            />

          )}

        </section>

      ) : (

        /* ==================================
           IN-PROGRESS LESSONS
        ================================== */

        <section>

          <div className="mb-4 flex items-center justify-between">

            <h2 className="font-semibold">
              In Progress
            </h2>

            <span className="text-xs text-muted">
              {inProgressLessons.length} lessons
            </span>

          </div>

          {inProgressLessons.length > 0 ? (

            <div className="grid gap-3 lg:grid-cols-2">

              {inProgressLessons.map(
                (record) => (

                  <TopicCard
                    key={record.topic._id}
                    topic={record.topic}
                    subject={record.subject}
                    bookmarked={
                      bookmarkedIds.has(
                        record.topic._id
                      )
                    }
                    readingProgress={
                      record.readingProgress
                    }
                    updating={
                      updatingBookmark ===
                      record.topic._id
                    }
                    disabled={
                      updatingBookmark !== null
                    }
                    onBookmark={() =>
                      void toggleBookmark(
                        record.topic._id
                      )
                    }
                  />

                )
              )}

            </div>

          ) : (

            <EmptyState
              icon={Clock3}
              title="No Lessons In Progress"
              description="പഠനം ആരംഭിച്ച പാഠങ്ങൾ ഇവിടെ കാണാം."
            />

          )}

        </section>

      )}

      {/* ==================================
          CONTENT AVAILABILITY
      ================================== */}

      {overview &&
        overview.publishedTopics === 0 && (

          <section className="flex items-start gap-3 rounded-xl border border-khaki/10 bg-military/50 p-4">

            <LockKeyhole
              size={19}
              className="mt-0.5 shrink-0 text-khaki"
            />

            <div>

              <h3 className="text-sm font-medium text-khaki">
                Learning Content Under Preparation
              </h3>

              <p className="mt-2 font-malayalam text-xs leading-relaxed text-muted">
                പഠനവിഷയങ്ങൾ തയ്യാറാക്കിക്കൊണ്ടിരിക്കുകയാണ്.
                പരിശോധന പൂർത്തിയാക്കിയ പാഠങ്ങൾ ഉടൻ
                പഠനത്തിനായി ലഭ്യമാക്കാം.
              </p>

            </div>

          </section>

        )}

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

          Synchronizing learning data...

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