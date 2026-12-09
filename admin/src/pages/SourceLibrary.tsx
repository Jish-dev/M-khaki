
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  AlertTriangle,
  Archive,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Database,
  LibraryBig,
  LoaderCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

import { useSourceLibrary } from "../hooks/useSourceLibrary";

import SourceCard from "../components/sources/SourceCard";
import SourceForm from "../components/sources/SourceForm";
import SourceReview from "../components/sources/SourceReview";

import {
  SOURCE_TYPES,
  SOURCE_TYPE_LABELS,
  SOURCE_LANGUAGE_LABELS,
  type SourceDetails,
  type SourceFilters,
} from "../types/source";

import { getSourceById } from "../services/sourceService";

import { getApiError } from "../services/api";

type ModalState =
  | { type: "create" }
  | {
      type: "edit" | "view" | "review";
      source: SourceDetails;
    }
  | null;

export default function SourceLibrary() {
  const library = useSourceLibrary();

  const [modal, setModal] =
    useState<ModalState>(null);

  const [openingId, setOpeningId] =
    useState<string | null>(null);

  const [detailError, setDetailError] =
    useState("");

  const detailController =
    useRef<AbortController | null>(null);

  const overview = library.overview?.overview;

  useEffect(() => {
    return () =>
      detailController.current?.abort();
  }, []);

  async function openSource(
    id: string,
    type: "edit" | "view" | "review"
  ) {
    detailController.current?.abort();

    const controller = new AbortController();

    detailController.current = controller;

    setOpeningId(id);
    setDetailError("");

    try {
      const source = await getSourceById(
        id,
        controller.signal
      );

      if (controller.signal.aborted) return;

      if (
        type !== "view" &&
        source.status === "archived"
      ) {
        setDetailError(
          "Restore this source before editing or reviewing."
        );

        return;
      }

      setModal({
        type,
        source,
      });
    } catch (error) {
      if (controller.signal.aborted) return;

      setDetailError(
        getApiError(
          error,
          "Unable to open source details."
        )
      );
    } finally {
      if (!controller.signal.aborted) {
        setOpeningId(null);
      }
    }
  }

  function handleSaved(message: string) {
    setModal(null);
    library.setNotice(message);
    library.refresh();
  }

  const stats = [
    {
      label: "Total Sources",
      value: overview?.totalSources,
      icon: LibraryBig,
      color: "khaki",
    },
    {
      label: "Verified Sources",
      value: overview?.verifiedSources,
      icon: ShieldCheck,
      color: "green",
    },
    {
      label: "Pending Review",
      value: overview?.pendingSources,
      icon: Clock3,
      color: "amber",
    },
    {
      label: "Archived Sources",
      value: overview?.archivedSources,
      icon: Archive,
      color: "muted",
    },
  ];

  return (
    <main className="flex min-w-0 flex-col gap-6 font-body text-[#F5F1E7]">
      {/* ==================================
          PAGE HEADER
      ================================== */}

      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-khaki">
            <Database size={14} />
            INTELLIGENCE DATABASE
          </div>

          <h1 className="font-heading text-4xl md:text-5xl font-bold mt-2">Source Library</h1>

          <p className="text-sm text-muted mt-2 leading-relaxed">
            Manage trusted reference materials
            for Mission Khaki and Mithra AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#C3B091]/20 bg-[#252C22] px-4 py-2.5 text-[13px] font-medium text-[#F5F1E7] transition hover:bg-[#35402D] disabled:cursor-not-allowed disabled:opacity-40"
            disabled={library.loading}
            onClick={library.refresh}
          >
            <RefreshCw
              size={17}
              className={
                library.loading
                  ? "animate-spin"
                  : ""
              }
            />
            Refresh
          </button>

          <button
            type="button"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#C3B091] px-4 py-2.5 text-xs font-semibold text-[#161B15] transition hover:bg-[#D5C5A9] disabled:cursor-not-allowed disabled:opacity-40"
            disabled={Boolean(openingId)}
            onClick={() =>
              setModal({ type: "create" })
            }
          >
            <Plus size={19} />
            Add Source
          </button>
        </div>
      </header>

      {/* ==================================
          OVERVIEW
      ================================== */}

      <section
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
        aria-label="Source statistics"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.label}
              className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[#C3B091]/15 bg-[#20271E] p-4 sm:flex-row sm:items-center sm:p-5"
            >
              <div
                className={`grid size-12 shrink-0 place-items-center rounded-xl ${stat.color === "green" ? "bg-green-400/10 text-green-300" : stat.color === "amber" ? "bg-amber-400/10 text-amber-300" : stat.color === "muted" ? "bg-white/5 text-[#9CA394]" : "bg-[#C3B091]/10 text-[#C3B091]"}`}
              >
                <Icon size={21} />
              </div>

              <div>
                <strong className="block font-heading text-4xl font-bold tabular-nums">
                  {library.overviewLoading &&
                  !overview
                    ? "..."
                    : stat.value?.toLocaleString() ??
                      "—"}
                </strong>

                <span className="text-xs text-[#9CA394]">{stat.label}</span>
              </div>
            </article>
          );
        })}
      </section>

      {library.overviewError && (
        <div className="flex items-center gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300 [&>svg]:shrink-0 [&>button]:ml-auto">
          <AlertTriangle size={18} />
          {library.overviewError}

          <button
            type="button"
            onClick={library.refresh}
          >
            Retry
          </button>
        </div>
      )}

      {/* ==================================
          AI READINESS
      ================================== */}

      <section className="flex flex-col gap-6 rounded-2xl border border-[#C3B091]/20 bg-gradient-to-br from-[#303C2A] to-[#20271E] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[#C3B091]/15 bg-[#C3B091]/10 text-[#C3B091]">
            <BrainCircuit size={30} />
          </div>

          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-khaki">
              MITHRA INTELLIGENCE
            </div>

            <h2 className="my-1 font-heading text-xl font-bold">Reference Readiness</h2>

            <p className="text-sm leading-relaxed text-[#9CA394]">
              Active, verified sources are eligible
              for Mithra AI content generation.
            </p>
          </div>
        </div>

        <div className="w-full shrink-0 lg:w-72">
          <div className="mb-2 flex items-center justify-between text-xs text-[#9CA394]">
            <span>Verification coverage</span>

            <strong className="font-heading text-3xl font-bold text-khaki">
              {overview
                ? `${overview.verificationPercentage}%`
                : "—"}
            </strong>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-[#C3B091]/10">
            <div
              className="h-full rounded-full bg-[#A7B795] transition-all duration-300"
              style={{
                width: `${
                  overview?.verificationPercentage ??
                  0
                }%`,
              }}
            />
          </div>

          <small className="mt-2 block text-xs text-[#9CA394]">
            {overview?.verifiedSources ?? "—"} of{" "}
            {overview?.activeSources ?? "—"} active
            sources verified
          </small>
        </div>
      </section>

      {/* ==================================
          NOTIFICATIONS
      ================================== */}

      {library.notice && (
        <div
          className="flex items-center gap-3 rounded-xl border border-green-400/20 bg-green-400/5 p-4 text-sm text-green-300 [&>svg]:shrink-0 [&>button]:ml-auto"
          role="status"
        >
          <CheckCircle2 size={19} />

          <span>{library.notice}</span>

          <button
            type="button"
            className="grid size-9 shrink-0 place-items-center rounded-lg hover:bg-white/10"
            aria-label="Dismiss notification"
            onClick={() =>
              library.setNotice("")
            }
          >
            <X size={16} />
          </button>
        </div>
      )}

      {(library.actionError || detailError) && (
        <div
          className="flex items-center gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300 [&>svg]:shrink-0 [&>button]:ml-auto"
          role="alert"
        >
          <AlertTriangle size={19} />

          {detailError || library.actionError}
        </div>
      )}

      {/* ==================================
          FILTER PANEL
      ================================== */}

      <section className="flex flex-col gap-4 rounded-2xl border border-[#C3B091]/15 bg-[#20271E] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-[#C3B091]/15 bg-[#161B15] px-3 text-[#9CA394] focus-within:border-[#C3B091]">
            <Search size={19} />

            <input
              className="h-11 min-w-0 flex-1 bg-transparent text-[13px] text-[#F5F1E7] outline-none placeholder:text-[#747F6E]"
              aria-label="Search sources"
              value={library.searchInput}
              onChange={(event) =>
                library.setSearchInput(
                  event.target.value
                )
              }
              placeholder="Search sources, authors, tags..."
              maxLength={100}
            />

            {library.searchInput && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() =>
                  library.setSearchInput("")
                }
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#C3B091]/20 bg-[#252C22] px-4 py-2.5 text-[13px] font-medium text-[#F5F1E7] transition hover:bg-[#35402D] disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!library.hasActiveFilters}
            onClick={library.resetFilters}
          >
            <RotateFilterIcon />
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <select
            className="min-h-11 w-full min-w-0 rounded-xl border border-[#C3B091]/15 bg-[#161B15] px-3 py-2 text-xs text-[#F5F1E7] outline-none [color-scheme:dark] focus:border-[#C3B091]"
            aria-label="Filter by subject"
            value={library.filters.subject}
            onChange={(event) =>
              library.updateFilter(
                "subject",
                event.target.value
              )
            }
          >
            <option value="all">
              All Subjects
            </option>

            <option value="general">
              General References
            </option>

            {library.subjects.map((subject) => (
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
            className="min-h-11 w-full min-w-0 rounded-xl border border-[#C3B091]/15 bg-[#161B15] px-3 py-2 text-xs text-[#F5F1E7] outline-none [color-scheme:dark] focus:border-[#C3B091]"
            aria-label="Filter by source type"
            value={library.filters.sourceType}
            onChange={(event) =>
              library.updateFilter(
                "sourceType",
                event.target.value as
                  SourceFilters["sourceType"]
              )
            }
          >
            <option value="all">
              All Source Types
            </option>

            {SOURCE_TYPES.map((type) => (
              <option key={type} value={type}>
                {SOURCE_TYPE_LABELS[type]}
              </option>
            ))}
          </select>

          <select
            className="min-h-11 w-full min-w-0 rounded-xl border border-[#C3B091]/15 bg-[#161B15] px-3 py-2 text-xs text-[#F5F1E7] outline-none [color-scheme:dark] focus:border-[#C3B091]"
            aria-label="Filter by language"
            value={library.filters.language}
            onChange={(event) =>
              library.updateFilter(
                "language",
                event.target.value as
                  SourceFilters["language"]
              )
            }
          >
            <option value="all">
              All Languages
            </option>

            {Object.entries(
              SOURCE_LANGUAGE_LABELS
            ).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <select
            className="min-h-11 w-full min-w-0 rounded-xl border border-[#C3B091]/15 bg-[#161B15] px-3 py-2 text-xs text-[#F5F1E7] outline-none [color-scheme:dark] focus:border-[#C3B091]"
            aria-label="Filter by verification"
            value={
              library.filters.verificationStatus
            }
            onChange={(event) =>
              library.updateFilter(
                "verificationStatus",
                event.target.value as
                  SourceFilters["verificationStatus"]
              )
            }
          >
            <option value="all">
              All Verification Statuses
            </option>
            <option value="pending">
              Pending Review
            </option>
            <option value="verified">
              Verified
            </option>
            <option value="rejected">
              Rejected
            </option>
          </select>

          <select
            className="min-h-11 w-full min-w-0 rounded-xl border border-[#C3B091]/15 bg-[#161B15] px-3 py-2 text-xs text-[#F5F1E7] outline-none [color-scheme:dark] focus:border-[#C3B091]"
            aria-label="Filter by source status"
            value={library.filters.status}
            onChange={(event) =>
              library.updateFilter(
                "status",
                event.target.value as
                  SourceFilters["status"]
              )
            }
          >
            <option value="active">
              Active Sources
            </option>
            <option value="archived">
              Archived Sources
            </option>
            <option value="all">
              All Sources
            </option>
          </select>
        </div>
      </section>

      {/* ==================================
          RESULTS HEADER
      ================================== */}

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold">Reference Materials</h2>

          <span className="text-xs text-[#9CA394]">
            {library.loading
              ? "Loading references..."
              : `${library.pagination.total} sources found`}
          </span>
        </div>

        <label className="flex items-center gap-2 text-xs text-[#9CA394] [&>select]:w-20">
          Show

          <select
            className="min-h-11 w-full min-w-0 rounded-xl border border-[#C3B091]/15 bg-[#161B15] px-3 py-2 text-xs text-[#F5F1E7] outline-none [color-scheme:dark] focus:border-[#C3B091]"
            value={library.filters.limit}
            onChange={(event) =>
              library.updateFilter(
                "limit",
                Number(event.target.value)
              )
            }
          >
            <option value={12}>12</option>
            <option value={24}>24</option>
            <option value={48}>48</option>
          </select>
        </label>
      </div>

      {/* ==================================
          SOURCE CARDS
      ================================== */}

      {library.loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {Array.from({ length: 6 }).map(
            (_, index) => (
              <div
                key={index}
                className="flex min-h-60 animate-pulse flex-col gap-5 rounded-2xl border border-[#C3B091]/15 bg-[#20271E] p-5 [&>div]:h-3 [&>div]:rounded-lg [&>div]:bg-[#35402D] [&>div:first-child]:size-12 [&>div:nth-child(2)]:w-4/5 [&>div:nth-child(3)]:w-3/5"
              >
                <div />
                <div />
                <div />
                <div />
              </div>
            )
          )}
        </div>
      ) : library.error ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-[#C3B091]/20 bg-[#20271E] px-5 py-16 text-center [&>svg]:text-[#C3B091] [&>h3]:font-heading [&>h3]:text-3xl [&>h3]:font-bold [&>p]:max-w-sm [&>p]:text-sm [&>p]:text-[#9CA394]">
          <AlertTriangle size={38} />

          <h3>Unable to load sources</h3>
          <p>{library.error}</p>

          <button
            type="button"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#C3B091] px-4 py-2.5 text-xs font-semibold text-[#161B15] transition hover:bg-[#D5C5A9] disabled:cursor-not-allowed disabled:opacity-40"
            onClick={library.refresh}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      ) : library.sources.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-[#C3B091]/20 bg-[#20271E] px-5 py-16 text-center [&>svg]:text-[#C3B091] [&>h3]:font-heading [&>h3]:text-3xl [&>h3]:font-bold [&>p]:max-w-sm [&>p]:text-sm [&>p]:text-[#9CA394]">
          <LibraryBig size={46} />

          <h3>No reference sources found</h3>

          <p>
            {library.hasActiveFilters
              ? "Try adjusting your search or filters."
              : "Add your first reference material to the Source Library."}
          </p>

          <button
            type="button"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#C3B091] px-4 py-2.5 text-xs font-semibold text-[#161B15] transition hover:bg-[#D5C5A9] disabled:cursor-not-allowed disabled:opacity-40"
            onClick={() =>
              library.hasActiveFilters
                ? library.resetFilters()
                : setModal({ type: "create" })
            }
          >
            {library.hasActiveFilters
              ? "Clear Filters"
              : "Add First Source"}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {library.sources.map((source) => (
            <SourceCard
              key={source._id}
              source={source}
              processing={
                library.processingId === source._id
              }
              disabled={
                Boolean(openingId) ||
                Boolean(library.processingId)
              }
              onView={() =>
                void openSource(
                  source._id,
                  "view"
                )
              }
              onEdit={() =>
                void openSource(
                  source._id,
                  "edit"
                )
              }
              onReview={() =>
                void openSource(
                  source._id,
                  "review"
                )
              }
              onToggleStatus={() =>
                void library.toggleSourceStatus(
                  source
                )
              }
            />
          ))}
        </div>
      )}

      {/* ==================================
          PAGINATION
      ================================== */}

      {!library.loading &&
        !library.error &&
        library.pagination.total > 0 && (
          <footer className="flex flex-wrap items-center justify-center gap-4 py-4 text-xs text-[#9CA394] sm:justify-between">
            <span>
              Showing{" "}
              {(library.pagination.page - 1) *
                library.pagination.limit +
                1}
              {"–"}
              {Math.min(
                library.pagination.page *
                  library.pagination.limit,
                library.pagination.total
              )}{" "}
              of {library.pagination.total}
            </span>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#C3B091]/20 bg-[#252C22] px-4 py-2.5 text-[13px] font-medium text-[#F5F1E7] transition hover:bg-[#35402D] disabled:cursor-not-allowed disabled:opacity-40"
                disabled={
                  !library.pagination.hasPreviousPage
                }
                onClick={() =>
                  library.setPage(
                    library.pagination.page - 1
                  )
                }
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="px-2 font-semibold text-[#C3B091]">
                {library.pagination.page} /{" "}
                {library.pagination.totalPages}
              </span>

              <button
                type="button"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#C3B091]/20 bg-[#252C22] px-4 py-2.5 text-[13px] font-medium text-[#F5F1E7] transition hover:bg-[#35402D] disabled:cursor-not-allowed disabled:opacity-40"
                disabled={
                  !library.pagination.hasNextPage
                }
                onClick={() =>
                  library.setPage(
                    library.pagination.page + 1
                  )
                }
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </footer>
        )}

      {openingId && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-[#C3B091]/20 bg-[#35402D] px-5 py-4 text-sm shadow-xl"
          role="status"
        >
          <LoaderCircle
            size={18}
            className="animate-spin"
          />

          Loading reference material...
        </div>
      )}

      {/* ==================================
          MODALS
      ================================== */}

      {modal?.type === "create" && (
        <SourceForm
          key="create-source"
          source={null}
          subjects={library.subjects}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      {modal?.type === "edit" && (
        <SourceForm
          key={modal.source._id}
          source={modal.source}
          subjects={library.subjects}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      {(modal?.type === "view" ||
        modal?.type === "review") && (
        <SourceReview
          key={`${modal.type}-${modal.source._id}`}
          source={modal.source}
          mode={modal.type}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
    </main>
  );
}

function RotateFilterIcon() {
  return <RefreshCw size={15} />;
}
