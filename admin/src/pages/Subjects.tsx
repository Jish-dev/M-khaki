import {
  useState,
  useRef,
  useEffect,
} from "react";

import {
  Plus,
  Search,
  RefreshCw,
  BookOpen,
  Layers3,
  CircleCheck,
  CircleOff,
  AlertCircle,
  X,
  FilterX,
  LoaderCircle,
  FileCheck2,
  ShieldAlert,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

import {
  motion,
} from "motion/react";

import SubjectCard from
  "../components/subjects/SubjectCard";

import SubjectForm from
  "../components/subjects/SubjectForm";

import {
  useSubjects,
} from "../hooks/useSubjects";

import type {
  AdminSubject,
  SubjectFormData,
  SubjectStatusFilter,
  SubjectPriorityFilter,
} from "../types/subject";

// ========================================
// STAT CARD
// ========================================

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string;
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: StatCardProps) {
  return (
    <div className="admin-panel p-4 md:p-5">

      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{
          backgroundColor: `${color}15`,
          color,
        }}
      >
        <Icon size={20} />
      </div>

      <p className="text-xs text-muted mt-4">
        {title}
      </p>

      <p className="font-heading text-4xl font-bold mt-1">
        {value.toLocaleString("en-IN")}
      </p>

    </div>
  );
}

// ========================================
// LOADING SKELETON
// ========================================

function SubjectSkeleton() {
  return (
    <div className="animate-pulse space-y-5">

      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">

        {Array.from({
          length: 5,
        }).map((_, index) => (
          <div
            key={index}
            className="h-32 bg-panel rounded-2xl"
          />
        ))}

      </div>

      <div className="h-16 rounded-xl bg-panel" />

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">

        {Array.from({
          length: 6,
        }).map((_, index) => (
          <div
            key={index}
            className="h-100 bg-panel rounded-2xl"
          />
        ))}

      </div>

    </div>
  );
}

// ========================================
// STATUS CONFIRMATION DIALOG
// ========================================

interface StatusDialogProps {
  subject: AdminSubject;
  updating: boolean;
  error: string;

  onClose: () => void;
  onConfirm: () => void;
}

function StatusDialog({
  subject,
  updating,
  error,
  onClose,
  onConfirm,
}: StatusDialogProps) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const isDeactivating =
    subject.isActive;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="status-dialog-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!updating) {
          onClose();
        }
      }}
      className="
        fixed inset-0 m-auto
        w-[calc(100%-32px)]
        max-w-md
        bg-panel text-cream
        rounded-2xl
        border border-military
        p-6
        backdrop:bg-black/70
        backdrop:backdrop-blur-sm
      "
    >

      <div
        className={`
          w-14 h-14 rounded-2xl
          flex items-center justify-center
          ${isDeactivating
            ? "bg-amber-500/10 text-amber-300"
            : "bg-emerald-500/10 text-emerald-400"
          }
        `}
      >

        {isDeactivating ? (
          <ShieldAlert size={28} />
        ) : (
          <CircleCheck size={28} />
        )}

      </div>

      <h2
        id="status-dialog-title"
        className="font-heading text-3xl font-bold mt-5"
      >
        {isDeactivating
          ? "Deactivate Subject?"
          : "Activate Subject?"}
      </h2>

      <p className="text-sm text-muted leading-relaxed mt-3">

        {isDeactivating
          ? `Are you sure you want to deactivate ${subject.name}? This subject will be hidden from the student Knowledge Base.`
          : `Activate ${subject.name} and make it available in the student Knowledge Base again?`}

      </p>

      <div className="bg-olive rounded-xl p-4 mt-5">

        <p className="text-xs text-muted">
          Existing content
        </p>

        <p className="text-sm font-medium mt-2">
          {subject.totalTopics} topics
        </p>

        <p className="text-xs text-muted mt-2 leading-relaxed">
          No topics, lessons or learning
          progress will be deleted.
        </p>

      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 p-3 rounded-lg bg-red-500/10 text-red-300 text-sm"
        >
          {error}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 mt-6">

        <button
          type="button"
          autoFocus
          disabled={updating}
          onClick={onClose}
          className="px-4 py-2.5 rounded-lg border border-military text-sm text-muted hover:text-cream"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={updating}
          onClick={onConfirm}
          className={`
            flex items-center gap-2
            px-4 py-2.5 rounded-lg
            text-sm font-semibold
            ${isDeactivating
              ? "bg-amber-400 text-olive"
              : "bg-emerald-500 text-olive"
            }
          `}
        >

          {updating && (
            <LoaderCircle
              size={16}
              className="animate-spin"
            />
          )}

          {updating
            ? "Updating..."
            : isDeactivating
              ? "Deactivate"
              : "Activate"}

        </button>

      </div>

    </dialog>
  );
}

// ========================================
// MAIN SUBJECT MANAGEMENT PAGE
// ========================================

export default function Subjects() {
  const {
    subjects,
    filteredSubjects,
    overview,

    loading,
    refreshing,
    saving,
    updatingId,

    error,
    actionError,
    notice,

    search,
    setSearch,

    statusFilter,
    setStatusFilter,

    priorityFilter,
    setPriorityFilter,

    resetFilters,
    clearActionError,
    clearNotice,

    refresh,
    saveSubject,
    toggleSubjectStatus,
  } = useSubjects();

  const [formOpen, setFormOpen] =
    useState(false);

  const [editingSubject, setEditingSubject] =
    useState<AdminSubject | null>(null);

  const [statusSubject, setStatusSubject] =
    useState<AdminSubject | null>(null);

  const busy =
    saving || updatingId !== null;

  const hasFilters =
    search.trim() !== "" ||
    statusFilter !== "all" ||
    priorityFilter !== "all";

  const nextOrder =
    subjects.length > 0
      ? Math.max(
        ...subjects.map(
          (subject) => subject.order
        )
      ) + 1
      : 0;

  // ========================================
  // CREATE SUBJECT
  // ========================================

  const openCreateForm = () => {
    clearActionError();

    setEditingSubject(null);
    setFormOpen(true);
  };

  // ========================================
  // EDIT SUBJECT
  // ========================================

  const openEditForm = (
    subject: AdminSubject
  ) => {
    clearActionError();

    setEditingSubject(subject);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;

    setFormOpen(false);
    setEditingSubject(null);
    clearActionError();
  };

  // ========================================
  // FORM SUBMIT
  // ========================================

  const handleSave = async (
    payload: SubjectFormData
  ): Promise<boolean> => {
    const success =
      await saveSubject(
        payload,
        editingSubject?._id
      );

    if (success) {
      setFormOpen(false);
      setEditingSubject(null);
    }

    return success;
  };

  // ========================================
  // ACTIVE STATUS CONFIRMATION
  // ========================================

  const openStatusDialog = (
    subject: AdminSubject
  ) => {
    clearActionError();
    setStatusSubject(subject);
  };

  const confirmStatusChange =
    async () => {
      if (!statusSubject) return;

      const success =
        await toggleSubjectStatus(
          statusSubject
        );

      if (success) {
        setStatusSubject(null);
      }
    };

  // ========================================
  // OVERVIEW CARDS
  // ========================================

  const stats: StatCardProps[] = [
    {
      title: "Total Subjects",
      value: overview.totalSubjects,
      icon: BookOpen,
      color: "#C3B091",
    },

    {
      title: "Active Subjects",
      value: overview.activeSubjects,
      icon: CircleCheck,
      color: "#91AB78",
    },

    {
      title: "Inactive Subjects",
      value: overview.inactiveSubjects,
      icon: CircleOff,
      color: "#9CA394",
    },

    {
      title: "Total Topics",
      value: overview.totalTopics,
      icon: Layers3,
      color: "#81A5C9",
    },

    {
      title: "Published Lessons",
      value: overview.publishedTopics,
      icon: FileCheck2,
      color: "#78A9A2",
    },
  ];

  return (
    <div className="max-w-400 mx-auto space-y-6">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <p className="text-xs font-medium uppercase tracking-[0.2em] text-khaki">
            Content Management
          </p>

          <h1 className="font-heading text-4xl md:text-5xl font-bold mt-1">
            Subjects
          </h1>

          <p className="text-sm text-muted mt-2">
            Organize and manage your mission syllabus.
          </p>

        </div>

        <div className="flex items-center gap-3">

          <button
            type="button"
            title="Refresh subjects"
            aria-label="Refresh subjects"
            disabled={
              refreshing ||
              loading ||
              busy
            }
            onClick={() => void refresh()}
            className="p-3 rounded-xl border border-military bg-panel text-khaki hover:bg-military"
          >

            <RefreshCw
              size={18}
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            />

          </button>

          <button
            type="button"
            disabled={
              busy ||
              loading ||
              Boolean(error)
            }
            onClick={openCreateForm}
            className="admin-primary-button"
          >

            <Plus size={19} />

            Add Subject

          </button>

        </div>

      </div>

      {/* SUCCESS NOTICE */}

      {notice && (
        <motion.div
          role="status"
          initial={{
            opacity: 0,
            y: -5,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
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

        </motion.div>
      )}

      {/* ACTION ERROR */}

      {actionError &&
        !formOpen &&
        !statusSubject && (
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

      {/* LOADING */}

      {loading ? (
        <SubjectSkeleton />
      ) : error && subjects.length === 0 ? (

        /* INITIAL LOAD ERROR */

        <div className="admin-panel p-10 text-center">

          <AlertCircle
            size={40}
            className="mx-auto text-red-400"
          />

          <h2 className="font-heading text-3xl font-bold mt-4">
            Unable to load subjects
          </h2>

          <p className="text-sm text-muted mt-3">
            {error}
          </p>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void refresh()}
            className="admin-primary-button mt-6"
          >

            <RefreshCw
              size={16}
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            />

            Try Again

          </button>

        </div>

      ) : (
        <>

          {/* REFRESH ERROR */}

          {error && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm"
            >
              {error}. Showing last loaded data.
            </div>
          )}

          {/* OVERVIEW */}

          <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 md:gap-4">

            {stats.map((stat) => (
              <StatCard
                key={stat.title}
                {...stat}
              />
            ))}

          </section>

          {/* SEARCH AND FILTERS */}

          {/* SEARCH AND FILTERS */}

          <section className="admin-panel p-4">

            <div className="flex flex-col lg:flex-row items-stretch gap-3">

              {/* SEARCH */}

              <div className="admin-search-wrapper">

                <Search
                  size={18}
                  className="admin-search-icon"
                />

                <input
                  type="search"
                  aria-label="Search subjects"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search subjects..."
                  className="admin-input admin-search-input"
                />

              </div>

              {/* FILTERS */}

              <div className="grid grid-cols-2 gap-3 lg:flex">

                <select
                  aria-label="Filter by active status"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as SubjectStatusFilter
                    )
                  }
                  className="admin-input admin-filter-input lg:w-40"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>

                <select
                  aria-label="Filter by priority"
                  value={priorityFilter}
                  onChange={(event) =>
                    setPriorityFilter(
                      event.target.value as SubjectPriorityFilter
                    )
                  }
                  className="admin-input admin-filter-input lg:w-44"
                >
                  <option value="all">All Priorities</option>
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="low">Low Priority</option>
                </select>

              </div>

              {/* RESET FILTERS */}

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-12 flex items-center justify-center gap-2 px-4 rounded-xl border border-military text-xs text-muted hover:text-khaki transition-colors"
                >
                  <FilterX size={16} />
                  Reset
                </button>
              )}

            </div>

          </section>

          {/* SUBJECT COUNT */}

          <div className="flex items-center justify-between gap-3">

            <p className="text-sm text-muted">

              Showing{" "}

              <span className="text-cream font-semibold">
                {filteredSubjects.length}
              </span>

              {" "}of {subjects.length} subjects

            </p>

            {refreshing && (
              <span className="flex items-center gap-2 text-xs text-muted">

                <LoaderCircle
                  size={14}
                  className="animate-spin"
                />

                Updating...

              </span>
            )}

          </div>

          {/* EMPTY STATE */}

          {filteredSubjects.length === 0 ? (
            <div className="admin-panel py-16 px-6 text-center">

              <div className="w-20 h-20 mx-auto bg-military rounded-2xl flex items-center justify-center text-khaki">

                {hasFilters ? (
                  <Search size={34} />
                ) : (
                  <BookOpen size={34} />
                )}

              </div>

              <h2 className="font-heading text-3xl font-bold mt-5">

                {hasFilters
                  ? "No matching subjects"
                  : "No subjects yet"}

              </h2>

              <p className="text-sm text-muted mt-3">

                {hasFilters
                  ? "Try changing your search or filters."
                  : "Create your first subject to organize the syllabus."}

              </p>

              <button
                type="button"
                disabled={busy || Boolean(error)}
                onClick={
                  hasFilters
                    ? resetFilters
                    : openCreateForm
                }
                className="admin-primary-button mt-6"
              >

                {hasFilters ? (
                  <>
                    <FilterX size={17} />

                    Reset Filters
                  </>
                ) : (
                  <>
                    <Plus size={17} />

                    Create Subject
                  </>
                )}

              </button>

            </div>
          ) : (

            /* SUBJECT GRID */

            <section className="grid md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">

              {filteredSubjects.map(
                (subject) => (
                  <SubjectCard
                    key={subject._id}
                    subject={subject}
                    updating={
                      updatingId === subject._id
                    }
                    disabled={
                      busy || refreshing
                    }
                    onEdit={openEditForm}
                    onToggleStatus={
                      openStatusDialog
                    }
                  />
                )
              )}

            </section>

          )}

        </>
      )}

      {/* CREATE / EDIT MODAL */}

      {formOpen && (
        <SubjectForm
          key={
            editingSubject?._id ||
            "create-subject"
          }
          subject={editingSubject}
          nextOrder={nextOrder}
          saving={saving}
          error={actionError}
          onClose={closeForm}
          onSubmit={handleSave}
        />
      )}

      {/* STATUS CONFIRMATION */}

      {statusSubject && (
        <StatusDialog
          subject={statusSubject}
          updating={
            updatingId === statusSubject._id
          }
          error={actionError}
          onClose={() => {
            if (!updatingId) {
              setStatusSubject(null);
              clearActionError();
            }
          }}
          onConfirm={() =>
            void confirmStatusChange()
          }
        />
      )}

    </div>
  );
}