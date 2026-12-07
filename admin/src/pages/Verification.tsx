import { Link } from "react-router-dom";

import {
  ShieldCheck,
  ShieldX,
  Clock3,
  BookOpenCheck,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  X,
} from "lucide-react";

import {
  useLessonStudio,
} from "../hooks/useLessonStudio";

import ReviewStatus from
  "../components/verification/ReviewStatus";

import type {
  StudioFilters,
} from "../types/lessonStudio";

export default function Verification() {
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

    updateFilter,
    setPage,
    resetFilters,
    refresh,
    hasActiveFilters,
  } = useLessonStudio();

  const stats = [
    {
      label: "Pending Review",
      value: overview?.pendingVerification,
      icon: Clock3,
      color: "#D4AD70",
    },
    {
      label: "Verified",
      value: overview?.verifiedTopics,
      icon: ShieldCheck,
      color: "#91AB78",
    },
    {
      label: "Rejected",
      value: overview?.rejectedTopics,
      icon: ShieldX,
      color: "#F87171",
    },
    {
      label: "Published",
      value: overview?.publishedTopics,
      icon: BookOpenCheck,
      color: "#81A5C9",
    },
  ];

  const firstResult =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) *
          pagination.limit + 1;

  const lastResult = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  return (
    <div className="review-page">

      {/* HEADER */}

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <p className="review-eyebrow">

            Content Quality Control

          </p>

          <h1 className="font-heading text-4xl md:text-5xl font-bold mt-2">

            Content Review Centre

          </h1>

          <p className="text-sm text-muted mt-2">

            Review, verify and publish
            PSC learning materials.

          </p>

        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={
            loading || overviewLoading
          }
          className="studio-secondary-button"
        >

          <RefreshCw
            size={17}
            className={
              loading || overviewLoading
                ? "animate-spin"
                : ""
            }
          />

          Refresh

        </button>

      </header>

      {/* STATISTICS */}

      <section className="grid grid-cols-2 xl:grid-cols-4 gap-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="studio-stat-card"
            >

              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center"
                style={{
                  color: stat.color,
                  backgroundColor:
                    `${stat.color}15`,
                }}
              >

                <Icon size={22} />

              </div>

              <p className="text-xs text-muted mt-4">

                {stat.label}

              </p>

              {overviewLoading ? (
                <div className="h-9 w-20 bg-military rounded animate-pulse mt-2" />
              ) : (
                <p
                  className="font-heading text-4xl font-bold mt-1"
                  style={{
                    color: stat.color,
                  }}
                >

                  {stat.value ?? "—"}

                </p>
              )}

            </div>
          );
        })}

      </section>

      {overviewError && (
        <div
          role="alert"
          className="studio-error-banner"
        >

          <AlertCircle size={17} />

          {overviewError}

        </div>
      )}

      {/* QUICK FILTERS */}

      <div className="review-quick-filters">

        {([
          ["all", "All Lessons"],
          ["pending", "Pending Review"],
          ["verified", "Verified"],
          ["rejected", "Rejected"],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() =>
              updateFilter(
                "verificationStatus",
                value
              )
            }
            className={`
              review-filter-chip
              ${
                filters.verificationStatus === value
                  ? "review-filter-chip-active"
                  : ""
              }
            `}
          >

            {label}

          </button>
        ))}

      </div>

      {/* SEARCH AND FILTERS */}

      <section className="studio-filter-panel">

        <div className="flex items-center justify-between gap-3">

          <h2 className="text-sm font-semibold">

            Filter Review Queue

          </h2>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="flex items-center gap-1 text-xs text-khaki"
            >

              <X size={14} />

              Clear Filters

            </button>
          )}

        </div>

        <div className="studio-filter-grid">

          <div className="studio-search-wrapper">

            <Search
              size={18}
              className="studio-search-icon"
            />

            <input
              type="search"
              aria-label="Search review lessons"
              maxLength={100}
              value={searchInput}
              onChange={(event) =>
                setSearchInput(
                  event.target.value
                )
              }
              placeholder="Search learning materials..."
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

                <X size={15} />

              </button>
            )}

          </div>

          <select
            aria-label="Subject filter"
            className="studio-select"
            value={filters.subject}
            onChange={(event) =>
              updateFilter(
                "subject",
                event.target.value
              )
            }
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

          <select
            aria-label="Verification filter"
            className="studio-select"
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

          <select
            aria-label="Publication filter"
            className="studio-select"
            value={filters.status}
            onChange={(event) =>
              updateFilter(
                "status",
                event.target.value as
                  StudioFilters["status"]
              )
            }
          >

            <option value="all">
              All Publication
            </option>

            <option value="draft">
              Draft
            </option>

            <option value="published">
              Published
            </option>

          </select>

          <select
            aria-label="Difficulty filter"
            className="studio-select"
            value={filters.difficulty}
            onChange={(event) =>
              updateFilter(
                "difficulty",
                event.target.value as
                  StudioFilters["difficulty"]
              )
            }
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

      {/* QUEUE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <h2 className="font-heading text-2xl font-bold">

          Review Queue

          {!loading && !error && (
            <span className="text-sm text-khaki ml-3">

              {pagination.total} Lessons

            </span>
          )}

        </h2>

        <select
          aria-label="Lessons per page"
          className="studio-select studio-page-size"
          value={filters.limit}
          onChange={(event) =>
            updateFilter(
              "limit",
              Number(event.target.value)
            )
          }
        >

          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={30}>30</option>

        </select>

      </div>

      {/* ERROR */}

      {error && (
        <section className="studio-empty-state">

          <AlertCircle
            size={36}
            className="text-red-400"
          />

          <h3 className="font-heading text-2xl font-bold">

            Unable to load review queue

          </h3>

          <p className="text-sm text-muted">

            {error}

          </p>

          <button
            type="button"
            onClick={refresh}
            className="studio-editor-button"
          >

            Try Again

          </button>

        </section>
      )}

      {/* LOADING */}

      {loading && !error && (
        <div className="space-y-3">

          {Array.from({ length: 5 }).map(
            (_, index) => (
              <div
                key={index}
                className="review-queue-row animate-pulse"
              >

                <div className="w-12 h-12 bg-military rounded-xl" />

                <div className="flex-1 space-y-3">

                  <div className="h-4 w-1/2 bg-military rounded" />

                  <div className="h-3 w-1/3 bg-military rounded" />

                </div>

              </div>
            )
          )}

        </div>
      )}

      {/* EMPTY STATE */}

      {!loading &&
        !error &&
        lessons.length === 0 && (
          <section className="studio-empty-state">

            <ClipboardCheck
              size={42}
              className="text-khaki"
            />

            <h3 className="font-heading text-2xl font-bold">

              No Lessons Found

            </h3>

            <p className="text-sm text-muted">

              No lessons match the selected
              review filters.

            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="studio-editor-button"
            >

              Reset Filters

            </button>

          </section>
        )}

      {completionError && !loading && (
        <div className="studio-error-banner">

          <AlertCircle size={16} />

          <span className="flex-1">

            {completionError}

          </span>

          <button
            type="button"
            onClick={refresh}
            className="underline"
          >

            Retry

          </button>

        </div>
      )}

      {/* REVIEW QUEUE */}

      {!loading &&
        !error &&
        lessons.length > 0 && (
          <section className="space-y-3">

            {lessons.map((lesson) => (
              <article
                key={lesson._id}
                className="review-queue-row"
              >

                <div className="review-queue-title">

                  <div className="review-queue-icon">

                    <BookOpen size={22} />

                  </div>

                  <div className="min-w-0">

                    <h3 className="font-malayalam text-sm font-semibold leading-relaxed wrap-break-word">

                      {lesson.titleMl ||
                        lesson.title}

                    </h3>

                    <p className="text-xs text-muted mt-2">

                      {lesson.subject?.name ||
                        "Unknown Subject"}

                      {" · "}

                      {lesson.difficulty}

                    </p>

                    {lesson.subject?.isActive === false && (
                      <p className="text-[11px] text-amber-300 mt-1">

                        Inactive Subject

                      </p>
                    )}

                  </div>

                </div>

                <div className="review-queue-progress">

                  <div className="flex items-center justify-between gap-2">

                    <span className="text-[11px] text-muted">

                      Content

                    </span>

                    <span className="text-xs font-semibold text-khaki">

                      {lesson.completion
                        ? `${lesson.completion.percentage}%`
                        : completionLoading
                          ? "Loading..."
                          : "Unavailable"}

                    </span>

                  </div>

                  {lesson.completion && (
                    <div className="studio-progress-track">

                      <div
                        className="studio-progress-fill"
                        style={{
                          width:
                            `${lesson.completion.percentage}%`,
                        }}
                      />

                    </div>
                  )}

                </div>

                <ReviewStatus
                  verificationStatus={
                    lesson.verificationStatus
                  }
                  status={lesson.status}
                />

                <Link
                  to={`/verification/${lesson._id}`}
                  className="studio-editor-button"
                >

                  <ClipboardCheck size={16} />

                  Review Lesson

                  <ArrowUpRight size={14} />

                </Link>

              </article>
            ))}

          </section>
        )}

      {/* PAGINATION */}

      {!loading &&
        !error &&
        pagination.total > 0 && (
          <div className="studio-pagination">

            <p className="text-xs text-muted">

              Showing {firstResult}–{lastResult}
              {" "}of {pagination.total} lessons

            </p>

            <div className="flex items-center gap-3">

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

                <ChevronLeft size={18} />

              </button>

              <span className="text-xs text-khaki">

                Page {pagination.page} of{" "}
                {pagination.totalPages}

              </span>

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

                <ChevronRight size={18} />

              </button>

            </div>

          </div>
        )}

    </div>
  );
}