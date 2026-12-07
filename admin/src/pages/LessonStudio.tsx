import {
  BookOpen,
  LibraryBig,
  FilePenLine,
  ShieldCheck,
  BookOpenCheck,
  RefreshCw,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  LoaderCircle,
  X,
  Info,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

import {
  useLessonStudio,
} from "../hooks/useLessonStudio";

import LessonCard from
  "../components/lesson/LessonCard";

import type {
  StudioFilters,
} from "../types/lessonStudio";

// ========================================
// STAT CARD
// ========================================

interface StatCardProps {
  label: string;
  value?: number;
  description: string;
  icon: LucideIcon;
  color: string;
  loading: boolean;
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  color,
  loading,
}: StatCardProps) {
  return (
    <div className="studio-stat-card">

      <div className="flex items-center justify-between gap-3">

        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{
            color,
            backgroundColor: `${color}15`,
          }}
        >

          <Icon size={21} />

        </div>

      </div>

      <p className="text-xs text-muted mt-4">

        {label}

      </p>

      {loading ? (
        <div className="h-9 w-20 rounded bg-military animate-pulse mt-2" />
      ) : (
        <p
          className="font-heading text-4xl font-bold mt-1"
          style={{ color }}
        >

          {value?.toLocaleString("en-IN") ??
            "—"}

        </p>
      )}

      <p className="text-[11px] text-muted mt-2">

        {description}

      </p>

    </div>
  );
}

// ========================================
// LOADING SKELETON
// ========================================

function LessonSkeleton() {
  return (
    <div className="studio-lesson-card animate-pulse">

      <div className="flex items-center gap-4">

        <div className="w-12 h-12 bg-military rounded-xl" />

        <div className="flex-1 space-y-2">

          <div className="h-4 w-3/4 bg-military rounded" />

          <div className="h-3 w-1/2 bg-military rounded" />

        </div>

      </div>

      <div className="h-3 w-2/3 bg-military rounded" />

      <div className="h-6 w-20 bg-military rounded" />

      <div className="bg-olive rounded-xl p-4 space-y-4">

        <div className="h-3 w-1/2 bg-military rounded" />

        <div className="h-1.5 bg-military rounded-full" />

        <div className="h-3 w-3/4 bg-military rounded" />

      </div>

      <div className="h-9 w-full bg-military rounded-lg" />

    </div>
  );
}

// ========================================
// PAGINATION NUMBERS
// ========================================

function getPageNumbers(
  currentPage: number,
  totalPages: number
): number[] {
  if (totalPages <= 5) {
    return Array.from(
      { length: totalPages },
      (_, index) => index + 1
    );
  }

  const start = Math.max(
    1,
    Math.min(
      currentPage - 2,
      totalPages - 4
    )
  );

  return Array.from(
    { length: 5 },
    (_, index) => start + index
  );
}

// ========================================
// MAIN PAGE
// ========================================

export default function LessonStudio() {
  const {
    lessons,
    subjects,
    overview,

    filters,
    pagination,

    searchInput,
    setSearchInput,

    loading,
    overviewLoading,
    completionLoading,

    error,
    overviewError,
    completionError,

    hasActiveFilters,

    updateFilter,
    setPage,
    resetFilters,
    refresh,
  } = useLessonStudio();

  const pageNumbers = getPageNumbers(
    pagination.page,
    pagination.totalPages
  );

  const busy =
    loading || overviewLoading;

  const firstResult =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) *
          pagination.limit +
        1;

  const lastResult = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  const stats = [
    {
      label: "Total Topics",
      value: overview?.totalTopics,
      description: "Planned learning materials",
      icon: LibraryBig,
      color: "#C3B091",
    },
    {
      label: "Draft Lessons",
      value: overview?.draftTopics,
      description: "Unpublished topics",
      icon: FilePenLine,
      color: "#D4AD70",
    },
    {
      label: "Verified",
      value: overview?.verifiedTopics,
      description: "Reviewed learning materials",
      icon: ShieldCheck,
      color: "#91AB78",
    },
    {
      label: "Published",
      value: overview?.publishedTopics,
      description: "Verified and published",
      icon: BookOpenCheck,
      color: "#81A5C9",
    },
  ];

  return (
    <div className="studio-page">

      {/* ========================================
          PAGE HEADER
      ======================================== */}

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-khaki">

            Content Management

          </p>

          <h1 className="font-heading text-4xl md:text-5xl font-bold mt-2">

            Lesson Studio

          </h1>

          <p className="text-sm text-muted mt-2 leading-relaxed">

            Create, edit and manage Malayalam
            learning materials.

          </p>

        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={busy}
          className="studio-secondary-button"
        >

          <RefreshCw
            size={17}
            className={
              busy ? "animate-spin" : ""
            }
          />

          Refresh

        </button>

      </header>

      {/* ========================================
          STATISTICS
      ======================================== */}

      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">

        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            {...stat}
            loading={overviewLoading}
          />
        ))}

      </section>

      {overviewError && (
        <div
          role="alert"
          className="studio-error-banner"
        >

          <AlertCircle
            size={18}
            className="shrink-0"
          />

          <span className="flex-1">

            {overviewError}

          </span>

          <button
            type="button"
            onClick={refresh}
            className="underline text-xs"
          >

            Retry

          </button>

        </div>
      )}

      {/* ========================================
          PUBLISHING PROGRESS
      ======================================== */}

      {overview && !overviewError && (
        <section className="studio-publishing-panel">

          <div className="flex items-center justify-between gap-4">

            <div className="flex items-center gap-3">

              <div className="w-11 h-11 rounded-xl bg-military text-khaki flex items-center justify-center shrink-0">

                <BookOpenCheck size={22} />

              </div>

              <div>

                <h2 className="font-heading text-xl font-bold">

                  Publishing Progress

                </h2>

                <p className="text-xs text-muted mt-1">

                  {overview.publishedTopics} of{" "}
                  {overview.totalTopics} topics
                  published

                </p>

              </div>

            </div>

            <p className="font-heading text-3xl font-bold text-khaki">

              {overview.publishingPercentage}%

            </p>

          </div>

          <div
            role="progressbar"
            aria-label="Publishing progress"
            aria-valuenow={
              overview.publishingPercentage
            }
            aria-valuemin={0}
            aria-valuemax={100}
            className="studio-progress-track"
          >

            <div
              className="studio-progress-fill"
              style={{
                width:
                  `${overview.publishingPercentage}%`,
              }}
            />

          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted">

            <span className="flex items-center gap-2">

              <span className="w-2 h-2 rounded-full bg-amber-400" />

              {overview.pendingVerification}{" "}
              Pending Verification

            </span>

            <span className="flex items-center gap-2">

              <span className="w-2 h-2 rounded-full bg-red-400" />

              {overview.rejectedTopics}{" "}
              Rejected

            </span>

          </div>

        </section>
      )}

      {/* ========================================
          SEARCH & FILTERS
      ======================================== */}

      <section className="studio-filter-panel">

        <div className="flex items-center justify-between gap-3">

          <div className="flex items-center gap-2">

            <SlidersHorizontal
              size={17}
              className="text-khaki"
            />

            <h2 className="text-sm font-semibold">

              Find Lessons

            </h2>

          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="flex items-center gap-1.5 text-xs text-khaki hover:text-cream"
            >

              <X size={14} />

              Clear Filters

            </button>
          )}

        </div>

        <div className="studio-filter-grid">

          {/* SEARCH */}

          <div className="studio-search-wrapper">

            <Search
              size={18}
              className="studio-search-icon"
            />

            <input
              type="search"
              aria-label="Search lessons"
              value={searchInput}
              maxLength={100}
              onChange={(event) =>
                setSearchInput(
                  event.target.value
                )
              }
              placeholder="Search lessons..."
              className="studio-search-input"
            />

            {searchInput && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() =>
                  setSearchInput("")
                }
                className="studio-search-clear"
              >

                <X size={16} />

              </button>
            )}

          </div>

          {/* SUBJECT FILTER */}

          <select
            aria-label="Filter by subject"
            value={filters.subject}
            onChange={(event) =>
              updateFilter(
                "subject",
                event.target.value
              )
            }
            className="studio-select"
          >

            <option value="all">

              All Subjects

            </option>

            {subjects.map((subject) => (
              <option
                key={subject._id}
                value={subject._id}
              >

                {subject.name}

                {!subject.isActive
                  ? " (Inactive)"
                  : ""}

              </option>
            ))}

          </select>

          {/* LESSON STATUS */}

          <select
            aria-label="Filter by lesson status"
            value={filters.status}
            onChange={(event) =>
              updateFilter(
                "status",
                event.target.value as
                  StudioFilters["status"]
              )
            }
            className="studio-select"
          >

            <option value="all">

              All Status

            </option>

            <option value="draft">

              Draft

            </option>

            <option value="published">

              Published

            </option>

          </select>

          {/* VERIFICATION STATUS */}

          <select
            aria-label="Filter by verification"
            value={
              filters.verificationStatus
            }
            onChange={(event) =>
              updateFilter(
                "verificationStatus",
                event.target.value as
                  StudioFilters["verificationStatus"]
              )
            }
            className="studio-select"
          >

            <option value="all">

              All Verification

            </option>

            <option value="pending">

              Pending

            </option>

            <option value="verified">

              Verified

            </option>

            <option value="rejected">

              Rejected

            </option>

          </select>

          {/* DIFFICULTY */}

          <select
            aria-label="Filter by difficulty"
            value={filters.difficulty}
            onChange={(event) =>
              updateFilter(
                "difficulty",
                event.target.value as
                  StudioFilters["difficulty"]
              )
            }
            className="studio-select"
          >

            <option value="all">

              All Difficulty

            </option>

            <option value="beginner">

              Beginner

            </option>

            <option value="intermediate">

              Intermediate

            </option>

            <option value="advanced">

              Advanced

            </option>

          </select>

        </div>

      </section>

      {/* ========================================
          RESULTS HEADER
      ======================================== */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <h2 className="font-heading text-2xl font-bold">

            Learning Materials

          </h2>

          {!loading && !error && (
            <span className="px-2.5 py-1 rounded-md bg-military text-khaki text-xs">

              {pagination.total}

            </span>
          )}

        </div>

        <div className="flex items-center gap-2">

          <span className="text-xs text-muted">

            Show

          </span>

          <select
            aria-label="Lessons per page"
            value={filters.limit}
            onChange={(event) =>
              updateFilter(
                "limit",
                Number(event.target.value)
              )
            }
            className="studio-select studio-page-size"
          >

            <option value={10}>10</option>

            <option value={20}>20</option>

            <option value={30}>30</option>

          </select>

        </div>

      </div>

      {/* COMPLETION INFORMATION */}

      <div className="flex items-start gap-2 text-xs text-muted leading-relaxed">

        <Info
          size={15}
          className="text-khaki shrink-0 mt-0.5"
        />

        <span>

          Content completion measures the
          presence of lesson content, notes,
          key points, facts and sources.
          It does not indicate factual
          verification.

        </span>

      </div>

      {/* ========================================
          ERROR STATE
      ======================================== */}

      {error && (
        <section className="studio-empty-state">

          <AlertCircle
            size={40}
            className="text-red-400"
          />

          <h3 className="font-heading text-3xl font-bold">

            Unable to load lessons

          </h3>

          <p className="text-sm text-muted">

            {error}

          </p>

          <button
            type="button"
            onClick={refresh}
            className="studio-editor-button"
          >

            <RefreshCw size={16} />

            Try Again

          </button>

        </section>
      )}

      {/* ========================================
          LOADING STATE
      ======================================== */}

      {loading && !error && (
        <div className="studio-lessons-grid">

          {Array.from({
            length: 6,
          }).map((_, index) => (
            <LessonSkeleton
              key={index}
            />
          ))}

        </div>
      )}

      {/* ========================================
          EMPTY STATE
      ======================================== */}

      {!loading &&
        !error &&
        lessons.length === 0 && (
          <section className="studio-empty-state">

            <div className="w-16 h-16 bg-military rounded-2xl flex items-center justify-center text-khaki">

              <BookOpen size={30} />

            </div>

            <h3 className="font-heading text-3xl font-bold">

              No Lessons Found

            </h3>

            <p className="text-sm text-muted max-w-sm">

              {hasActiveFilters
                ? "No lessons match the selected filters. Try another search."
                : "Create topics in Topic Management to start writing lessons."}

            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="studio-editor-button"
              >

                Clear Filters

              </button>
            )}

          </section>
        )}

      {/* ========================================
          COMPLETION LOADING STATUS
      ======================================== */}

      {!loading &&
        !error &&
        completionLoading && (
          <div
            role="status"
            className="flex items-center gap-2 text-xs text-muted"
          >

            <LoaderCircle
              size={14}
              className="animate-spin text-khaki"
            />

            Calculating lesson completion...

          </div>
        )}

      {!loading &&
        !error &&
        completionError && (
          <div
            role="alert"
            className="studio-error-banner"
          >

            <AlertCircle size={17} />

            <span className="flex-1">

              {completionError}

            </span>

            <button
              type="button"
              onClick={refresh}
              className="underline text-xs"
            >

              Retry

            </button>

          </div>
        )}

      {/* ========================================
          LESSON CARDS
      ======================================== */}

      {!loading &&
        !error &&
        lessons.length > 0 && (
          <section className="studio-lessons-grid">

            {lessons.map((lesson) => (
              <LessonCard
                key={lesson._id}
                lesson={lesson}
                completionLoading={
                  completionLoading
                }
              />
            ))}

          </section>
        )}

      {/* ========================================
          PAGINATION
      ======================================== */}

      {!loading &&
        !error &&
        pagination.total > 0 && (
          <section className="studio-pagination">

            <p className="text-xs text-muted">

              Showing{" "}

              <span className="text-cream font-medium">

                {firstResult}–{lastResult}

              </span>

              {" "}of{" "}

              <span className="text-cream font-medium">

                {pagination.total}

              </span>

              {" "}lessons

            </p>

            <div className="flex flex-wrap items-center gap-1.5">

              <button
                type="button"
                aria-label="Previous page"
                disabled={
                  !pagination.hasPreviousPage
                }
                onClick={() =>
                  setPage(
                    pagination.page - 1
                  )
                }
                className="studio-page-button"
              >

                <ChevronLeft size={17} />

              </button>

              {pageNumbers.map((page) => (
                <button
                  key={page}
                  type="button"
                  aria-label={`Page ${page}`}
                  aria-current={
                    page === pagination.page
                      ? "page"
                      : undefined
                  }
                  onClick={() =>
                    setPage(page)
                  }
                  className={`
                    studio-page-button
                    ${
                      page === pagination.page
                        ? "studio-page-active"
                        : ""
                    }
                  `}
                >

                  {page}

                </button>
              ))}

              <button
                type="button"
                aria-label="Next page"
                disabled={
                  !pagination.hasNextPage
                }
                onClick={() =>
                  setPage(
                    pagination.page + 1
                  )
                }
                className="studio-page-button"
              >

                <ChevronRight size={17} />

              </button>

            </div>

          </section>
        )}

    </div>
  );
}