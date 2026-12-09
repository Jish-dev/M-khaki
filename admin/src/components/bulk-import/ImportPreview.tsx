import {
  useMemo,
  useState,
} from "react";

import {
  Search,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  XCircle,
  Copy,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  RefreshCw,
  Database,
  LoaderCircle,
  FileText,
  GitCompareArrows,
} from "lucide-react";

import {
  IMPORT_STATUS_LABELS,
  isImportableRow,
} from "../../types/bulkImport";

import type {
  ImportDocument,
  ImportMode,
  ImportPreviewData,
  ImportPreviewStatus,
} from "../../types/bulkImport";

import ComparisonModal from
  "./ComparisonModal";

import type {
  ComparisonApproval,
} from "../../types/importComparison";

import type {
  ImportPreviewRow,
} from "../../types/bulkImport";

interface Props {
  document: ImportDocument;
  preview: ImportPreviewData;
  mode: ImportMode;
  selectedRows: number[];
  selectedCount: number;
  selectedConflictCount: number;
  eligibleCount: number;
  allSelected: boolean;
  canImport: boolean;
  importing: boolean;
  busy: boolean;
  executionUncertain: boolean;

  onModeChange: (mode: ImportMode) => void;
  onToggleRow: (row: number) => void;
  onToggleAll: () => void;
  onClearSelection: () => void;
  onRefresh: () => void;
  onBack: () => void;
  onImport: () => void;
}

const statusStyles: Record<
  ImportPreviewStatus,
  string
> = {
  ready:
    "border-[#A7C799]/20 bg-[#A7C799]/5 text-[#A7C799]",

  conflict:
    "border-amber-400/20 bg-amber-400/5 text-amber-200",

  invalid:
    "border-red-400/20 bg-red-400/5 text-red-300",

  duplicate:
    "border-orange-400/20 bg-orange-400/5 text-orange-300",

  protected:
    "border-khaki/20 bg-military text-khaki",
};

const statusIcons = {
  ready: CheckCircle2,
  conflict: AlertTriangle,
  invalid: XCircle,
  duplicate: Copy,
  protected: ShieldCheck,
};

function readLesson(
  document: ImportDocument,
  row: number
) {
  const lesson = document.lessons[row - 1];

  if (
    !lesson ||
    typeof lesson !== "object" ||
    Array.isArray(lesson)
  ) {
    return null;
  }

  return lesson as Record<string, unknown>;
}

export default function ImportPreview({
  document,
  preview,
  mode,
  selectedRows,
  selectedCount,
  selectedConflictCount,
  eligibleCount,
  allSelected,
  canImport,
  importing,
  busy,
  executionUncertain,

  onModeChange,
  onToggleRow,
  onToggleAll,
  onClearSelection,
  onRefresh,
  onBack,
  onImport,
}: Props) {
  const [query, setQuery] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<"all" | ImportPreviewStatus>("all");

  const [expandedRows, setExpandedRows] =
    useState<number[]>([]);

  const [reviewSession, setReviewSession] = useState(() => ({
    document,
    preview,
    mode,
    comparisonRow: null as ImportPreviewRow | null,
    approvals: [] as ComparisonApproval[],
  }));

  // Reset reviews whenever the input or validation session changes.
  if (reviewSession.document !== document ||
      reviewSession.preview !== preview ||
      reviewSession.mode !== mode) {
    setReviewSession({ document, preview, mode, comparisonRow: null, approvals: [] });
  }

  const sessionMatches = reviewSession.document === document &&
    reviewSession.preview === preview && reviewSession.mode === mode;
  const comparisonRow = sessionMatches ? reviewSession.comparisonRow : null;
  const comparisonApprovals = sessionMatches ? reviewSession.approvals : [];

  function resetReviews() {
    setReviewSession({ document, preview, mode, comparisonRow: null, approvals: [] });
  }

  const filteredRows = useMemo(() => {
    const search =
      query.trim().toLowerCase();

    return preview.rows.filter((row) => {
      const matchesStatus =
        statusFilter === "all" ||
        row.status === statusFilter;

      const searchable = [
        row.topicTitle,
        row.subjectName,
        row.subjectSlug,
        row.topicSlug,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesStatus &&
        (
          !search ||
          searchable.includes(search)
        )
      );
    });
  }, [preview, query, statusFilter]);

  function toggleExpanded(row: number) {
    setExpandedRows((current) =>
      current.includes(row)
        ? current.filter(
            (value) => value !== row
          )
        : [...current, row]
    );
  }

  const stats = [
    {
      label: "Total Lessons",
      value: preview.summary.total,
      color: "text-cream",
    },
    {
      label: "Ready",
      value: preview.summary.ready,
      color: "text-[#A7C799]",
    },
    {
      label: "Conflicts",
      value: preview.summary.conflicts,
      color: "text-amber-200",
    },
    {
      label: "Invalid",
      value: preview.summary.invalid,
      color: "text-red-300",
    },
    {
      label: "Duplicates",
      value: preview.summary.duplicates,
      color: "text-orange-300",
    },
    {
      label: "Protected",
      value: preview.summary.protected,
      color: "text-khaki",
    },
  ];


  function isComparisonApproved(row: ImportPreviewRow): boolean {
    return comparisonApprovals.some((approval) =>
      approval.row === row.row &&
      approval.topicId === row.topicId &&
      approval.expectedUpdatedAt === row.updatedAt
    );
  }

  function openComparison(row: ImportPreviewRow) {
    if (busy || executionUncertain || row.status !== "conflict" ||
        !row.topicId || !row.updatedAt) return;
    setReviewSession((current) => ({ ...current, comparisonRow: row }));
  }

  function closeComparison() {
    setReviewSession((current) => ({ ...current, comparisonRow: null }));
  }

  function handleComparisonApproval(approval: ComparisonApproval) {
    if (!sessionMatches || busy || executionUncertain || !comparisonRow ||
        approval.row !== comparisonRow.row ||
        approval.topicId !== comparisonRow.topicId ||
        approval.expectedUpdatedAt !== comparisonRow.updatedAt) return;
    setReviewSession((current) => ({
      ...current,
      comparisonRow: null,
      approvals: [...current.approvals.filter((item) => item.row !== approval.row), approval],
    }));
  }

  function revokeComparisonApproval(rowNumber: number) {
    setReviewSession((current) => ({
      ...current,
      approvals: current.approvals.filter((item) => item.row !== rowNumber),
    }));
  }

  const selectedConflicts = preview.rows.filter((row) =>
    mode === "replace" && row.status === "conflict" && selectedRows.includes(row.row)
  );
  const pendingConflictReviews = selectedConflicts.filter((row) => !isComparisonApproved(row)).length;
  const reviewedConflictCount = preview.rows.filter((row) =>
    row.status === "conflict" && isComparisonApproved(row)
  ).length;
  const canExecute = canImport && !busy && !importing && !executionUncertain &&
    pendingConflictReviews === 0 && !comparisonRow;

  function handleImport() {
    if (canExecute) onImport();
  }

  return (
    <div className="min-w-0 space-y-6">

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">

        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-khaki/10 bg-panel p-4"
          >

            <p className="text-xs text-muted">
              {stat.label}
            </p>

            <strong
              className={
                "mt-2 block font-heading text-4xl font-bold " +
                stat.color
              }
            >
              {stat.value}
            </strong>

          </div>
        ))}

      </div>

      {/* WORKSPACE */}

      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">

        <section className="min-w-0 rounded-2xl border border-khaki/10 bg-panel p-4 sm:p-6">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="font-heading text-2xl font-bold">
                Import Preview
              </h2>

              <p className="mt-1 text-xs text-muted">
                Review validation results and select lessons.
              </p>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => { resetReviews(); onRefresh(); }}
              className="inline-flex items-center gap-2 rounded-lg border border-khaki/15 px-3 py-2 text-xs text-khaki hover:bg-military disabled:opacity-40"
            >
              <RefreshCw size={15} />
              Revalidate
            </button>

          </div>

          {/* SEARCH AND FILTER */}

          <div className="mt-5 grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_160px]">

            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-khaki/15 bg-olive px-3 focus-within:border-khaki">

              <Search
                size={17}
                className="shrink-0 text-muted"
              />

              <input
                value={query}
                onChange={(event) =>
                  setQuery(event.target.value)
                }
                placeholder="Search lessons..."
                aria-label="Search import lessons"
                className="h-11 w-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
              />

            </div>

            <select
              value={statusFilter}
              aria-label="Filter import status"
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as
                    "all" | ImportPreviewStatus
                )
              }
              className="h-11 w-full min-w-0 rounded-xl border border-khaki/15 bg-olive px-3 text-xs outline-none focus:border-khaki"
            >
              <option value="all">
                All Statuses
              </option>

              {Object.entries(
                IMPORT_STATUS_LABELS
              ).map(([value, label]) => (
                <option
                  key={value}
                  value={value}
                >
                  {label}
                </option>
              ))}
            </select>

          </div>

          {/* SELECTION CONTROLS */}

          <div className="my-5 flex flex-wrap items-center justify-between gap-3 border-y border-khaki/10 py-3">

            <label className="flex items-center gap-2 text-xs">

              <input
                type="checkbox"
                checked={allSelected}
                disabled={
                  busy || eligibleCount === 0
                }
                onChange={onToggleAll}
                className="size-4 accent-khaki"
              />

              Select all eligible lessons

            </label>

            <button
              type="button"
              disabled={busy}
              onClick={onClearSelection}
              className="text-xs text-muted hover:text-khaki disabled:opacity-40"
            >
              Clear selection
            </button>

          </div>

          <p className="mb-3 text-[11px] text-muted">
            Showing {filteredRows.length} of{" "}
            {preview.rows.length} lessons.
            Selection applies across all filters.
          </p>

          {/* LESSON ROWS */}

          <div className="space-y-3">

            {filteredRows.map((row) => {
              const Icon =
                statusIcons[row.status];

              const eligible =
                isImportableRow(row, mode);

              const selected =
                selectedRows.includes(row.row);

              const expanded =
                expandedRows.includes(row.row);

              const lesson =
                readLesson(document, row.row);

              return (
                <article
                  key={row.row}
                  className={
                    "min-w-0 rounded-xl border p-4 transition-colors " +
                    (
                      selected
                        ? "border-khaki/35 bg-military/20"
                        : "border-khaki/10 bg-olive/60"
                    )
                  }
                >

                  <div className="flex items-start gap-3">

                    <input
                      type="checkbox"
                      aria-label={`Select lesson ${row.row}`}
                      checked={selected && eligible}
                      disabled={!eligible || busy}
                      onChange={() =>
                        onToggleRow(row.row)
                      }
                      className="mt-1 size-4 shrink-0 accent-khaki disabled:opacity-30"
                    />

                    <div className="min-w-0 flex-1">

                      <div className="flex flex-wrap items-center gap-2">

                        <span className="text-[10px] text-muted">
                          ROW {row.row}
                        </span>

                        <span
                          className={
                            "inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium " +
                            statusStyles[row.status]
                          }
                        >
                          <Icon size={12} />

                          {IMPORT_STATUS_LABELS[
                            row.status
                          ]}
                        </span>

                      </div>

                      <h3 className="mt-2 break-words font-malayalam text-sm font-semibold leading-relaxed">
                        {row.topicTitle ||
                          row.topicSlug ||
                          "Unmapped lesson"}
                      </h3>

                      <p className="mt-2 break-all text-[11px] text-muted">
                        {row.subjectSlug || "Unknown subject"}
                        {" / "}
                        {row.topicSlug || "Unknown topic"}
                      </p>

                      {row.errors.length > 0 && (
                        <div className="mt-3 space-y-1.5">

                          {row.errors.map(
                            (error, index) => (
                              <p
                                key={index}
                                className="flex items-start gap-2 text-xs leading-relaxed text-red-300"
                              >
                                <XCircle
                                  size={13}
                                  className="mt-0.5 shrink-0"
                                />

                                {error}
                              </p>
                            )
                          )}

                        </div>
                      )}

                      {row.warnings.length > 0 && (
                        <div className="mt-3 space-y-1.5">

                          {row.warnings.map(
                            (warning, index) => (
                              <p
                                key={index}
                                className="flex items-start gap-2 text-[11px] leading-relaxed text-muted"
                              >
                                <AlertTriangle
                                  size={13}
                                  className="mt-0.5 shrink-0 text-khaki"
                                />

                                {warning}
                              </p>
                            )
                          )}

                        </div>
                      )}

                      {row.status === "conflict" && (
                        <div className="mt-4 space-y-3 rounded-xl border border-khaki/10 bg-panel/60 p-3">
                          <div className="flex items-center gap-2">
                            {isComparisonApproved(row) ? (
                              <><CheckCircle2 size={15} className="shrink-0 text-[#A7C799]" />
                              <span className="text-[11px] font-semibold text-[#A7C799]">Replacement Reviewed</span></>
                            ) : (
                              <><AlertTriangle size={15} className="shrink-0 text-amber-200" />
                              <span className="text-[11px] font-semibold text-amber-200">{mode === "replace" ? "Comparison Required" : "Existing Draft — Skipped"}</span></>
                            )}
                          </div>
                          <p className="text-[11px] leading-relaxed text-muted">
                            Review the differences between the existing draft and incoming lesson content.
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <button type="button" disabled={busy || executionUncertain || !row.topicId || !row.updatedAt}
                              onClick={() => openComparison(row)}
                              className="inline-flex items-center justify-center gap-2 rounded-lg border border-khaki/20 bg-military/30 px-3 py-2.5 text-xs font-medium text-khaki transition hover:bg-military disabled:opacity-40">
                              <GitCompareArrows size={15} />
                              {isComparisonApproved(row) ? "Review Again" : "Compare Changes"}
                            </button>
                            {isComparisonApproved(row) && (
                              <button type="button" disabled={busy} onClick={() => revokeComparisonApproval(row.row)}
                                className="rounded-lg border border-khaki/10 px-3 py-2.5 text-[11px] text-muted hover:text-red-300 disabled:opacity-40">
                                Revoke Approval
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      aria-label={
                        expanded
                          ? "Hide lesson preview"
                          : "Show lesson preview"
                      }
                      aria-expanded={expanded}
                      onClick={() =>
                        toggleExpanded(row.row)
                      }
                      className="grid size-8 shrink-0 place-items-center rounded-lg border border-khaki/10 text-muted hover:text-khaki"
                    >
                      {expanded ? (
                        <ChevronUp size={17} />
                      ) : (
                        <ChevronDown size={17} />
                      )}
                    </button>

                  </div>

                  {/* EXPANDED LESSON PREVIEW */}

                  {expanded && (
                    <div className="mt-4 space-y-4 border-t border-khaki/10 pt-4">

                      <div className="flex items-center gap-2 text-xs font-semibold text-khaki">
                        <FileText size={15} />
                        Incoming Lesson Content
                      </div>

                      <div className="max-h-80 min-h-40 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-khaki/10 bg-olive p-4 font-malayalam text-sm leading-loose">

                        {typeof lesson?.content === "string"
                          ? lesson.content
                          : "No valid lesson content."}

                      </div>

                      {[
                        {
                          key: "shortNotes",
                          label: "Short Notes",
                        },
                        {
                          key: "keyPoints",
                          label: "Key Points",
                        },
                        {
                          key: "importantFacts",
                          label: "Important Facts",
                        },
                      ].map((section) => {
                        const value =
                          lesson?.[section.key];

                        const items =
                          Array.isArray(value)
                            ? value.filter(
                                (item): item is string =>
                                  typeof item === "string"
                              )
                            : [];

                        return (
                          <div
                            key={section.key}
                            className="rounded-xl border border-khaki/10 bg-olive p-4"
                          >

                            <h4 className="text-xs font-semibold text-khaki">
                              {section.label}
                              {" · "}
                              {items.length}
                            </h4>

                            <div className="mt-3 space-y-2">

                              {items.length === 0 && (
                                <p className="text-xs text-muted">
                                  No content supplied.
                                </p>
                              )}

                              {items.map(
                                (item, index) => (
                                  <p
                                    key={index}
                                    className="break-words font-malayalam text-xs leading-loose"
                                  >
                                    {index + 1}. {item}
                                  </p>
                                )
                              )}

                            </div>

                          </div>
                        );
                      })}

                      <div className="rounded-xl border border-khaki/10 bg-olive p-4">

                        <h4 className="text-xs font-semibold text-khaki">
                          References
                        </h4>

                        <pre className="mt-3 max-h-52 overflow-auto whitespace-pre-wrap break-all text-xs leading-relaxed text-muted">
                          {JSON.stringify(
                            lesson?.sources ?? [],
                            null,
                            2
                          )}
                        </pre>

                      </div>

                    </div>
                  )}

                </article>
              );
            })}

            {filteredRows.length === 0 && (
              <div className="py-12 text-center">

                <Search
                  size={30}
                  className="mx-auto text-muted"
                />

                <h3 className="mt-3 font-heading text-2xl font-bold">
                  No Matching Lessons
                </h3>

                <p className="mt-2 text-xs text-muted">
                  Try changing the search or status filter.
                </p>

              </div>
            )}

          </div>

        </section>

        {/* RIGHT SIDE */}

        <aside className="min-w-0 space-y-5">

          <section className="rounded-2xl border border-khaki/10 bg-panel p-5">

            <h2 className="font-heading text-2xl font-bold">
              Import Configuration
            </h2>

            <div className="mt-5 space-y-3">

              {[
                {
                  value: "skip" as const,
                  label: "Skip existing lessons",
                },
                {
                  value: "replace" as const,
                  label: "Replace existing drafts",
                },
              ].map((item) => (
                <label
                  key={item.value}
                  className={
                    "flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-xs " +
                    (
                      mode === item.value
                        ? "border-khaki/40 bg-military/30"
                        : "border-khaki/10 bg-olive"
                    )
                  }
                >
                  <input
                    type="radio"
                    name="preview-import-mode"
                    checked={mode === item.value}
                    disabled={busy}
                    onChange={() => {
                      resetReviews();
                      onModeChange(item.value);
                    }}
                    className="size-4 accent-khaki"
                  />

                  {item.label}
                </label>
              ))}

            </div>

            {mode === "replace" && (
              <p className="mt-4 text-xs leading-relaxed text-amber-200">
                Select conflict rows explicitly.
                Existing draft content will be overwritten.
              </p>
            )}

          </section>

          <section className="rounded-2xl border border-khaki/10 bg-panel p-5">

            <div className="flex items-center gap-3">
              <Database
                size={22}
                className="text-khaki"
              />

              <h2 className="font-heading text-2xl font-bold">
                Import Summary
              </h2>
            </div>

            <div className="mt-5 space-y-4">

              <div className="flex items-center justify-between">

                <span className="text-xs text-muted">
                  Eligible lessons
                </span>

                <strong className="font-heading text-2xl">
                  {eligibleCount}
                </strong>

              </div>

              <div className="flex items-center justify-between">

                <span className="text-xs text-muted">
                  Selected lessons
                </span>

                <strong className="font-heading text-3xl text-khaki">
                  {selectedCount}
                </strong>

              </div>

              <div className="flex items-center justify-between">

                <span className="text-xs text-muted">
                  Draft replacements
                </span>

                <strong className="font-heading text-2xl text-amber-200">
                  {selectedConflictCount}
                </strong>

              </div>

            </div>

            <div className="my-5 flex items-start gap-2 rounded-xl border border-khaki/10 bg-military/30 p-3 text-[11px] leading-relaxed text-muted">

              <ShieldCheck
                size={18}
                className="shrink-0 text-khaki"
              />

              All selected lessons will be saved
              as draft and pending verification.

            </div>

            {executionUncertain && (
              <p className="mb-4 text-xs leading-relaxed text-amber-200">
                Revalidate the file before
                attempting another import.
              </p>
            )}

            {mode === "replace" && preview.summary.conflicts > 0 && (
              <div className="mb-4 space-y-2 rounded-xl border border-khaki/10 bg-olive p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted">Reviewed conflicts</span>
                  <strong className="text-[#A7C799]">{reviewedConflictCount}/{preview.summary.conflicts}</strong>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-military">
                  <div className="h-full rounded-full bg-[#A7C799] transition-all" style={{ width: `${reviewedConflictCount / preview.summary.conflicts * 100}%` }} />
                </div>
              </div>
            )}
            {pendingConflictReviews > 0 && (
              <div role="status" className="mb-4 flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3">
                <AlertTriangle size={17} className="shrink-0 text-amber-200" />
                <p className="text-xs leading-relaxed text-amber-200">
                  {pendingConflictReviews} selected conflict lesson(s) require comparison approval before import.
                </p>
              </div>
            )}
            <button
              type="button"
              disabled={!canExecute}
              onClick={handleImport}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-khaki px-4 py-3.5 text-sm font-semibold text-olive transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >

              {importing ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Importing...
                </>
              ) : (
                <>
                  <Database size={17} />
                  Import {selectedCount} Lessons
                </>
              )}

            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => { resetReviews(); onBack(); }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-khaki/15 px-4 py-3 text-xs text-muted hover:bg-military disabled:opacity-40"
            >
              <ArrowLeft size={15} />
              Back to Upload
            </button>

          </section>

        </aside>

      </div>

      {comparisonRow && !busy && !executionUncertain && (
        <ComparisonModal
          key={`${comparisonRow.row}-${comparisonRow.updatedAt}`}
          document={document}
          row={comparisonRow}
          onClose={closeComparison}
          onApprove={handleComparisonApproval}
        />
      )}
    </div>
  );
}
