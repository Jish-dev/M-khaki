import { useState } from "react";

import {
  Plus,
  Search,
  RefreshCw,
  BookOpen,
  FileText,
  FileCheck2,
  ShieldAlert,
  AlertCircle,
  CircleCheck,
  FilterX,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  X,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { useTopics } from "../hooks/useTopics";

import TopicForm from
  "../components/topics/TopicForm";

import TopicTable from
  "../components/topics/TopicTable";

import type {
  AdminTopic,
  TopicFilters,
  TopicFormData,
} from "../types/topic";

// ========================================
// STAT CARD
// ========================================

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string;
  loading: boolean;
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  loading,
}: StatCardProps) {
  return (
    <div className="admin-panel p-4 md:p-5">

      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center"
        style={{
          backgroundColor: `${color}18`,
          color,
        }}
      >
        <Icon size={21} />
      </div>

      <p className="text-xs text-muted mt-4">
        {title}
      </p>

      <p className="font-heading text-4xl font-bold mt-1">
        {loading ? "—" : value}
      </p>

    </div>
  );
}

// ========================================
// LOADING SKELETON
// ========================================

function TopicSkeleton() {
  return (
    <div className="admin-panel p-5 space-y-5 animate-pulse">

      {Array.from({ length: 8 }).map(
        (_, index) => (
          <div
            key={index}
            className="flex items-center gap-4"
          >

            <div className="w-11 h-11 bg-military rounded-xl" />

            <div className="flex-1 space-y-2">

              <div className="h-3 w-2/3 bg-military rounded" />

              <div className="h-2 w-1/3 bg-military rounded" />

            </div>

            <div className="hidden md:block h-7 w-24 bg-military rounded-lg" />

            <div className="h-8 w-16 bg-military rounded-lg" />

          </div>
        )
      )}

    </div>
  );
}

// ========================================
// MAIN PAGE
// ========================================

export default function Topics() {
  const {
    topics,
    subjects,
    filters,
    pagination,
    overview,

    page,
    limit,
    setPage,
    changeLimit,

    loading,
    subjectsLoading,
    saving,

    error,
    subjectError,
    actionError,
    notice,

    updateFilter,
    resetFilters,
    refresh,
    saveTopic,

    clearNotice,
    clearActionError,
  } = useTopics();

  const [formOpen, setFormOpen] =
    useState(false);

  const [editingTopic, setEditingTopic] =
    useState<AdminTopic | null>(null);

  const hasFilters =
    filters.search.trim() !== "" ||
    filters.subject !== "" ||
    filters.difficulty !== "all" ||
    filters.examType !== "all" ||
    filters.status !== "all" ||
    filters.verificationStatus !== "all";

  // CREATE TOPIC

  const openCreateForm = () => {
    clearActionError();
    setEditingTopic(null);
    setFormOpen(true);
  };

  // EDIT TOPIC

  const openEditForm = (
    topic: AdminTopic
  ) => {
    clearActionError();
    setEditingTopic(topic);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;

    setFormOpen(false);
    setEditingTopic(null);
    clearActionError();
  };

  const handleSave = async (
    payload: TopicFormData
  ): Promise<boolean> => {
    const success = await saveTopic(
      payload,
      editingTopic || undefined
    );

    if (success) {
      setFormOpen(false);
      setEditingTopic(null);
    }

    return success;
  };

  // PAGINATION

  const totalPages = Math.max(
    1,
    pagination.totalPages
  );

  const startItem =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) *
          pagination.limit + 1;

  const endItem = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  const pageNumbers = Array.from(
    {
      length: Math.min(5, totalPages),
    },
    (_, index) =>
      Math.max(
        1,
        Math.min(
          page - 2,
          totalPages - 4
        )
      ) + index
  );

  const canCreate =
    !subjectsLoading &&
    !subjectError &&
    subjects.some(
      (subject) => subject.isActive
    );

  return (
    <div className="max-w-400 mx-auto min-w-0 space-y-6">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <p className="text-xs uppercase tracking-[0.2em] text-khaki font-medium">
            Content Management
          </p>

          <h1 className="font-heading text-4xl md:text-5xl font-bold mt-1">
            Topics
          </h1>

          <p className="text-sm text-muted mt-2">
            Organize, manage and prepare your learning content.
          </p>

        </div>

        <div className="flex items-center gap-3">

          <button
            type="button"
            aria-label="Refresh topics"
            disabled={loading || saving}
            onClick={refresh}
            className="p-3 rounded-xl border border-military bg-panel text-khaki hover:bg-military"
          >

            <RefreshCw
              size={18}
              className={
                loading ? "animate-spin" : ""
              }
            />

          </button>

          <button
            type="button"
            disabled={!canCreate || saving}
            onClick={openCreateForm}
            className="admin-primary-button"
          >

            <Plus size={19} />

            Add Topic

          </button>

        </div>

      </div>

      {/* SUCCESS NOTIFICATION */}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm"
        >

          <CircleCheck
            size={19}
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

      {/* SUBJECT ERROR */}

      {subjectError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm"
        >
          {subjectError}

          <button
            type="button"
            onClick={refresh}
            className="ml-3 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* GLOBAL STATISTICS */}

      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">

        <StatCard
          title="Total Topics"
          value={overview.totalTopics}
          icon={BookOpen}
          color="#C3B091"
          loading={subjectsLoading || Boolean(subjectError)}
        />

        <StatCard
          title="Published Lessons"
          value={overview.publishedTopics}
          icon={FileCheck2}
          color="#91AB78"
          loading={subjectsLoading || Boolean(subjectError)}
        />

        <StatCard
          title="Draft Topics"
          value={overview.draftTopics}
          icon={FileText}
          color="#81A5C9"
          loading={subjectsLoading || Boolean(subjectError)}
        />

        <StatCard
          title="Pending Review"
          value={overview.pendingTopics}
          icon={ShieldAlert}
          color="#D4AD70"
          loading={subjectsLoading || Boolean(subjectError)}
        />

      </section>

      {/* SEARCH AND FILTERS */}

      <section className="admin-panel p-4 space-y-3">

        {/* SEARCH */}

        <div className="flex flex-col sm:flex-row gap-3">

          <div className="admin-search-wrapper">

            <Search
              size={18}
              className="admin-search-icon"
            />

            <input
              type="search"
              aria-label="Search topics"
              value={filters.search}
              onChange={(event) =>
                updateFilter(
                  "search",
                  event.target.value
                )
              }
              placeholder="Search topics in English or Malayalam..."
              className="admin-input admin-search-input"
            />

          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="h-12 px-4 rounded-xl border border-military text-muted hover:text-khaki flex items-center justify-center gap-2 text-sm"
            >

              <FilterX size={16} />

              Reset Filters

            </button>
          )}

        </div>

        {/* FILTER GRID */}

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">

          {/* SUBJECT FILTER */}

          <select
            aria-label="Filter by subject"
            value={filters.subject}
            disabled={subjectsLoading || Boolean(subjectError)}
            onChange={(event) =>
              updateFilter(
                "subject",
                event.target.value
              )
            }
            className="admin-input admin-filter-input min-w-0"
          >

            <option value="">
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

          {/* DIFFICULTY FILTER */}

          <select
            aria-label="Filter by difficulty"
            value={filters.difficulty}
            onChange={(event) =>
              updateFilter(
                "difficulty",
                event.target.value as TopicFilters["difficulty"]
              )
            }
            className="admin-input admin-filter-input min-w-0"
          >

            <option value="all">
              All Difficulties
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

          {/* EXAM FILTER */}

          <select
            aria-label="Filter by exam type"
            value={filters.examType}
            onChange={(event) =>
              updateFilter(
                "examType",
                event.target.value as TopicFilters["examType"]
              )
            }
            className="admin-input admin-filter-input min-w-0"
          >

            <option value="all">
              All Exams
            </option>

            <option value="CPO">CPO</option>

            <option value="APB">APB</option>

          </select>

          {/* STATUS FILTER */}

          <select
            aria-label="Filter by publication status"
            value={filters.status}
            onChange={(event) =>
              updateFilter(
                "status",
                event.target.value as TopicFilters["status"]
              )
            }
            className="admin-input admin-filter-input min-w-0"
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

          {/* VERIFICATION FILTER */}

          <select
            aria-label="Filter by verification status"
            value={filters.verificationStatus}
            onChange={(event) =>
              updateFilter(
                "verificationStatus",
                event.target.value as TopicFilters["verificationStatus"]
              )
            }
            className="admin-input admin-filter-input min-w-0"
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

        </div>

      </section>

      {/* RESULTS HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <p className="text-sm text-muted">

          {loading ? (
            <span className="inline-flex items-center gap-2">

              <LoaderCircle
                size={15}
                className="animate-spin"
              />

              Loading topics...

            </span>
          ) : error ? (
            "Topics unavailable"
          ) : (
            <>
              Showing{" "}

              <span className="text-cream font-medium">
                {startItem}–{endItem}
              </span>

              {" "}of {pagination.total} topics
            </>
          )}

        </p>

        <div className="flex items-center gap-2">

          <span className="text-xs text-muted">
            Rows per page
          </span>

          <select
            aria-label="Rows per page"
            value={limit}
            onChange={(event) =>
              changeLimit(
                Number(event.target.value)
              )
            }
            className="admin-input admin-filter-input w-24"
          >

            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>

          </select>

        </div>

      </div>

      {/* TOPIC RESULTS */}

      {loading ? (
        <TopicSkeleton />
      ) : error ? (

        <div className="admin-panel p-10 text-center">

          <AlertCircle
            size={40}
            className="text-red-400 mx-auto"
          />

          <h2 className="font-heading text-3xl font-bold mt-4">
            Unable to load topics
          </h2>

          <p className="text-sm text-muted mt-3">
            {error}
          </p>

          <button
            type="button"
            onClick={refresh}
            className="admin-primary-button mt-5"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

        </div>

      ) : topics.length === 0 ? (

        <div className="admin-panel py-16 px-6 text-center">

          <div className="w-20 h-20 rounded-2xl bg-military text-khaki flex items-center justify-center mx-auto">

            {hasFilters ? (
              <Search size={34} />
            ) : (
              <BookOpen size={34} />
            )}

          </div>

          <h2 className="font-heading text-3xl font-bold mt-5">

            {hasFilters
              ? "No matching topics"
              : "No topics available"}

          </h2>

          <p className="text-sm text-muted mt-3">

            {hasFilters
              ? "Try changing your search or filters."
              : "Create a topic to start building your syllabus."}

          </p>

          <button
            type="button"
            disabled={!hasFilters && !canCreate}
            onClick={
              hasFilters
                ? resetFilters
                : openCreateForm
            }
            className="admin-primary-button mt-6"
          >

            {hasFilters ? (
              <>
                <FilterX size={16} />
                Reset Filters
              </>
            ) : (
              <>
                <Plus size={16} />
                Create Topic
              </>
            )}

          </button>

        </div>

      ) : (

        <>
          <TopicTable
            topics={topics}
            disabled={saving || subjectsLoading || Boolean(subjectError)}
            onEdit={openEditForm}
          />

          {/* PAGINATION */}

          <section className="admin-panel p-4 flex flex-wrap items-center justify-between gap-4">

            <p className="text-xs text-muted">

              Page {page} of {totalPages}

            </p>

            <div className="flex items-center gap-1.5">

              <button
                type="button"
                aria-label="Previous page"
                disabled={
                  !pagination.hasPreviousPage ||
                  loading
                }
                onClick={() =>
                  setPage((previous) =>
                    Math.max(1, previous - 1)
                  )
                }
                className="topic-page-button"
              >

                <ChevronLeft size={18} />

              </button>

              {pageNumbers.map((number) => (
                <button
                  key={number}
                  type="button"
                  aria-label={`Page ${number}`}
                  aria-current={
                    page === number
                      ? "page"
                      : undefined
                  }
                  onClick={() => setPage(number)}
                  className={`
                    topic-page-button
                    ${
                      page === number
                        ? "topic-page-active"
                        : ""
                    }
                  `}
                >

                  {number}

                </button>
              ))}

              <button
                type="button"
                aria-label="Next page"
                disabled={
                  !pagination.hasNextPage ||
                  loading
                }
                onClick={() =>
                  setPage((previous) =>
                    Math.min(
                      totalPages,
                      previous + 1
                    )
                  )
                }
                className="topic-page-button"
              >

                <ChevronRight size={18} />

              </button>

            </div>

          </section>

        </>

      )}

      {/* CREATE / EDIT MODAL */}

      {formOpen && (
        <TopicForm
          key={editingTopic?._id || "create-topic"}
          topic={editingTopic}
          subjects={subjects}
          selectedSubject={filters.subject}
          saving={saving}
          error={actionError}
          onClose={closeForm}
          onSubmit={handleSave}
        />
      )}

    </div>
  );
}