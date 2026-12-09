
import {
  useEffect,
  useRef,
  useId,
} from "react";

import {
  createPortal,
} from "react-dom";

import {
  GitCompareArrows,
  X,
  LoaderCircle,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  Check,
  Plus,
  Minus,
  Clock3,
  BookOpen,
  NotebookPen,
  ListChecks,
  Lightbulb,
  LibraryBig,
  ArrowRight,
  FileCheck2,
} from "lucide-react";

import useImportComparison from
  "../../hooks/useImportComparison";

import ComparisonPanel from
  "./ComparisonPanel";

import {
  COMPARISON_TABS,
} from "../../types/importComparison";

import type {
  ComparisonTab,
  ComparisonApproval,
} from "../../types/importComparison";

import type {
  ImportDocument,
  ImportPreviewRow,
} from "../../types/bulkImport";

interface Props {
  document: ImportDocument;

  row: ImportPreviewRow;

  onClose: () => void;

  onApprove: (
    approval: ComparisonApproval
  ) => void;
}

const tabIcons = {
  lesson: BookOpen,
  notes: NotebookPen,
  points: ListChecks,
  facts: Lightbulb,
  sources: LibraryBig,
};

const sourceLabels: Record<
  string,
  string
> = {
  manual: "Manual",
  "ai-generated": "AI Generated",
  official: "Official",
  reference: "Reference",
};

function formatDate(value: string) {
  const date = new Date(value);

  if (
    !Number.isFinite(date.getTime())
  ) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }
  ).format(date);
}

export default function ComparisonModal({
  document: importDocument,
  row,
  onClose,
  onApprove,
}: Props) {
  const review = useImportComparison({
    document: importDocument,
    row,
  });

  const modalRef =
    useRef<HTMLDivElement>(null);

  const closeButtonRef =
    useRef<HTMLButtonElement>(null);

  const closeRef =
    useRef(onClose);

  const titleId = useId();

  const descriptionId = useId();

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  // ======================================
  // MODAL LIFECYCLE
  // ======================================

  useEffect(() => {
    const previousFocus =
      window.document.activeElement;

    const previousOverflow =
      window.document.body.style.overflow;

    window.document.body.style.overflow =
      "hidden";

    closeButtonRef.current?.focus();

    function handleKeyDown(
      event: KeyboardEvent
    ) {
      if (event.key === "Escape") {
        event.preventDefault();

        closeRef.current();

        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const modal = modalRef.current;

      if (!modal) return;

      const focusable = Array.from(
        modal.querySelectorAll<HTMLElement>(
          'button:not([disabled]), ' +
          'input:not([disabled]), ' +
          'select:not([disabled]), ' +
          'textarea:not([disabled]), ' +
          'a[href], ' +
          '[tabindex="0"]'
        )
      ).filter(
        (element) =>
          element.getClientRects().length > 0
      );

      const first = focusable[0];

      const last =
        focusable[focusable.length - 1];

      if (!first || !last) {
        event.preventDefault();
        return;
      }

      const active =
        window.document.activeElement;

      if (
        !modal.contains(active)
      ) {
        event.preventDefault();

        if (event.shiftKey) {
          last.focus();
        } else {
          first.focus();
        }

        return;
      }

      if (
        event.shiftKey &&
        active === first
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        active === last
      ) {
        event.preventDefault();
        first.focus();
      }
    }

    window.document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.document.body.style.overflow =
        previousOverflow;

      window.document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus();
      }
    };
  }, []);

  // ======================================
  // COMPARISON STATISTICS
  // ======================================

  const comparison =
    review.comparison;

  const sections = comparison
    ? Object.values(
        comparison.sections
      )
    : [];

  const totalAdded =
    sections.reduce(
      (total, section) =>
        total + section.added,
      0
    );

  const totalRemoved =
    sections.reduce(
      (total, section) =>
        total + section.removed,
      0
    );

  const stats = [
    {
      label: "Changed Sections",

      value:
        `${comparison?.changedSections ?? 0}/5`,

      icon: GitCompareArrows,

      color: "text-khaki",
    },
    {
      label: "Added Lines / Items",

      value: `+${totalAdded}`,

      icon: Plus,

      color: "text-[#A7C799]",
    },
    {
      label: "Removed Lines / Items",

      value: `−${totalRemoved}`,

      icon: Minus,

      color: "text-red-300",
    },
  ];

  // ======================================
  // APPROVAL
  // ======================================

  function handleApprove() {
    const approval =
      review.createApproval();

    if (!approval) return;

    onApprove(approval);
  }

  function handleTabChange(
    tab: ComparisonTab
  ) {
    review.setTab(tab);
  }

  // ======================================
  // MODAL RENDER
  // ======================================

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-2 backdrop-blur-sm sm:p-5 lg:p-8">

      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="flex max-h-[96dvh] w-full max-w-[1440px] min-w-0 flex-col overflow-hidden rounded-2xl border border-khaki/20 bg-olive font-body text-cream shadow-2xl"
      >

        {/* ==================================
            FIXED MODAL HEADER
        ================================== */}

        <header className="flex shrink-0 items-start gap-3 border-b border-khaki/10 bg-panel px-4 py-5 sm:gap-4 sm:px-6">

          <div className="grid size-12 shrink-0 place-items-center rounded-xl border border-khaki/15 bg-military text-khaki sm:size-14">

            <GitCompareArrows size={25} />

          </div>

          <div className="min-w-0 flex-1">

            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-khaki">

              Conflict Review Centre

            </p>

            <h2
              id={titleId}
              className="mt-1 font-heading text-3xl font-bold sm:text-4xl"
            >

              Compare Lesson

            </h2>

            <p
              id={descriptionId}
              className="mt-2 break-words font-malayalam text-xs leading-relaxed text-muted sm:text-sm"
            >

              {row.topicTitle ||
                row.topicSlug}

            </p>

          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="grid size-9 shrink-0 place-items-center rounded-xl border border-khaki/10 text-muted transition hover:bg-military hover:text-cream focus-visible:outline-2 focus-visible:outline-khaki"
          >

            <X size={20} />

          </button>

        </header>

        {/* ==================================
            SCROLLABLE MODAL BODY
        ================================== */}

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">

          {/* LOADING STATE */}

          {review.loading && (
            <div className="flex min-h-80 flex-col items-center justify-center text-center">

              <div className="grid size-20 place-items-center rounded-2xl border border-khaki/15 bg-military">

                <LoaderCircle
                  size={36}
                  className="animate-spin text-khaki"
                />

              </div>

              <h3 className="mt-6 font-heading text-3xl font-bold">

                Loading Comparison

              </h3>

              <p className="mt-3 max-w-sm text-xs leading-relaxed text-muted">

                Retrieving the current lesson
                and identifying incoming changes.

              </p>

            </div>
          )}

          {/* ERROR STATE */}

          {!review.loading &&
            review.error && (
              <div className="flex min-h-80 flex-col items-center justify-center text-center">

                <div className="grid size-20 place-items-center rounded-2xl border border-red-400/20 bg-red-400/5">

                  <AlertTriangle
                    size={35}
                    className="text-red-300"
                  />

                </div>

                <h3 className="mt-5 font-heading text-3xl font-bold">

                  Comparison Unavailable

                </h3>

                <p
                  role="alert"
                  className="mt-3 max-w-md text-sm leading-relaxed text-muted"
                >

                  {review.error}

                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">

                  <button
                    type="button"
                    onClick={review.refresh}
                    className="inline-flex items-center gap-2 rounded-xl bg-khaki px-4 py-3 text-xs font-semibold text-olive hover:brightness-110"
                  >

                    <RefreshCw size={16} />

                    Retry

                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-khaki/15 px-4 py-3 text-xs text-muted hover:bg-military"
                  >

                    Back to Preview

                  </button>

                </div>

                <p className="mt-4 max-w-sm text-[11px] leading-relaxed text-muted">

                  If the lesson has changed,
                  close this comparison and
                  revalidate the import file.

                </p>

              </div>
            )}

          {/* COMPARISON CONTENT */}

          {!review.loading &&
            !review.error &&
            comparison &&
            review.activeSection && (
              <div className="min-w-0 space-y-5">

                {/* CONFLICT NOTICE */}

                <div className="flex items-start gap-3 rounded-xl border border-amber-400/15 bg-amber-400/5 p-4">

                  <AlertTriangle
                    size={21}
                    className="mt-0.5 shrink-0 text-amber-200"
                  />

                  <div className="min-w-0 flex-1">

                    <h3 className="text-sm font-semibold text-amber-200">

                      Existing Draft Detected

                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-muted">

                      Compare the current lesson
                      with the incoming content
                      before approving replacement.

                    </p>

                  </div>

                </div>

                {/* TOPIC METADATA */}

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-khaki/10 bg-panel p-4 lg:grid-cols-4">

                  <div className="min-w-0">

                    <p className="text-[10px] uppercase tracking-wider text-muted">

                      Subject

                    </p>

                    <p className="mt-2 break-words text-xs font-medium">

                      {row.subjectName ||
                        row.subjectSlug}

                    </p>

                  </div>

                  <div className="min-w-0">

                    <p className="text-[10px] uppercase tracking-wider text-muted">

                      Topic Slug

                    </p>

                    <p className="mt-2 break-all text-xs font-medium">

                      {row.topicSlug}

                    </p>

                  </div>

                  <div>

                    <p className="text-[10px] uppercase tracking-wider text-muted">

                      Current Status

                    </p>

                    <p className="mt-2 text-xs font-medium capitalize text-khaki">

                      {comparison.existing.status}

                      {" · "}

                      {comparison.existing.verificationStatus}

                    </p>

                  </div>

                  <div>

                    <p className="text-[10px] uppercase tracking-wider text-muted">

                      Last Updated

                    </p>

                    <div className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed">

                      <Clock3
                        size={13}
                        className="mt-0.5 shrink-0 text-khaki"
                      />

                      {formatDate(
                        comparison.existing.updatedAt
                      )}

                    </div>

                  </div>

                </div>

                {/* STATISTICS */}

                <div className="grid grid-cols-3 gap-2 sm:gap-4">

                  {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                      <div
                        key={stat.label}
                        className="min-w-0 rounded-xl border border-khaki/10 bg-panel p-3 sm:p-5"
                      >

                        <div className="flex items-center justify-between gap-2">

                          <span className="text-[10px] leading-relaxed text-muted sm:text-xs">

                            {stat.label}

                          </span>

                          <Icon
                            size={17}
                            className={
                              "hidden shrink-0 sm:block " +
                              stat.color
                            }
                          />

                        </div>

                        <strong
                          className={
                            "mt-2 block font-heading text-3xl font-bold sm:text-4xl " +
                            stat.color
                          }
                        >

                          {stat.value}

                        </strong>

                      </div>
                    );
                  })}

                </div>

                {/* SOURCE TYPE CHANGE */}

                {comparison.sourceTypeChanged && (
                  <div className="flex flex-wrap items-center gap-3 rounded-xl border border-khaki/15 bg-military/30 p-4">

                    <LibraryBig
                      size={18}
                      className="text-khaki"
                    />

                    <span className="text-xs font-semibold">

                      Source Type Changed

                    </span>

                    <span className="rounded-md bg-red-400/10 px-2.5 py-1.5 text-[11px] text-red-300">

                      {sourceLabels[
                        comparison.existing.sourceType
                      ] ??
                        comparison.existing.sourceType}

                    </span>

                    <ArrowRight
                      size={15}
                      className="text-muted"
                    />

                    <span className="rounded-md bg-[#A7C799]/10 px-2.5 py-1.5 text-[11px] text-[#A7C799]">

                      {sourceLabels[
                        comparison.incoming.sourceType
                      ] ??
                        comparison.incoming.sourceType}

                    </span>

                  </div>
                )}

                {/* IDENTICAL CONTENT NOTICE */}

                {!comparison.hasChanges && (
                  <div className="flex items-start gap-3 rounded-xl border border-[#A7C799]/20 bg-[#A7C799]/5 p-4">

                    <CheckCircle2
                      size={20}
                      className="shrink-0 text-[#A7C799]"
                    />

                    <div>

                      <h3 className="text-sm font-semibold text-[#A7C799]">

                        No Content Changes Detected

                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-muted">

                        The incoming lesson appears
                        identical to the current
                        content. Replacement may
                        be unnecessary.

                      </p>

                    </div>

                  </div>
                )}

                {/* COMPARISON TOOLBAR */}

                <section className="rounded-xl border border-khaki/10 bg-panel p-3 sm:p-4">

                  <div
                    aria-label="Comparison sections"
                    className="flex flex-wrap gap-2"
                  >

                    {COMPARISON_TABS.map(
                      (tab) => {
                        const Icon =
                          tabIcons[tab.id];

                        const active =
                          review.tab === tab.id;

                        const changed =
                          comparison.sections[
                            tab.id
                          ].hasChanges;

                        return (
                          <button
                            key={tab.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              handleTabChange(tab.id)
                            }
                            className={
                              "inline-flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors " +
                              (
                                active
                                  ? "border-khaki/30 bg-military text-khaki"
                                  : "border-transparent text-muted hover:bg-olive hover:text-cream"
                              )
                            }
                          >

                            <Icon size={15} />

                            {tab.label}

                            {changed && (
                              <span
                                aria-label="Contains changes"
                                className="size-1.5 rounded-full bg-amber-300"
                              />
                            )}

                          </button>
                        );
                      }
                    )}

                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-khaki/10 pt-4">

                    <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">

                      <input
                        type="checkbox"
                        checked={
                          review.showChangesOnly
                        }
                        onChange={(event) =>
                          review.setShowChangesOnly(
                            event.target.checked
                          )
                        }
                        className="size-4 accent-khaki"
                      />

                      Show changes only

                    </label>

                    <div className="flex flex-wrap items-center gap-4 text-[11px]">

                      <span className="flex items-center gap-1 text-[#A7C799]">

                        <Plus size={13} />

                        Added

                      </span>

                      <span className="flex items-center gap-1 text-red-300">

                        <Minus size={13} />

                        Removed

                      </span>

                      <span className="text-muted">

                        Unchanged

                      </span>

                    </div>

                  </div>

                </section>

                {/* SIDE-BY-SIDE COMPARISON */}

                <div className="grid min-w-0 items-start gap-4 lg:grid-cols-2">

                  <ComparisonPanel
                    key={`existing-${review.tab}`}
                    side="existing"
                    tab={review.tab}
                    segments={
                      review.existingSegments
                    }
                    changeCount={
                      review.activeSection.removed
                    }
                    showChangesOnly={
                      review.showChangesOnly
                    }
                    sourceType={
                      comparison.existing.sourceType
                    }
                  />

                  <ComparisonPanel
                    key={`incoming-${review.tab}`}
                    side="incoming"
                    tab={review.tab}
                    segments={
                      review.incomingSegments
                    }
                    changeCount={
                      review.activeSection.added
                    }
                    showChangesOnly={
                      review.showChangesOnly
                    }
                    sourceType={
                      comparison.incoming.sourceType
                    }
                  />

                </div>

                {/* ACTIVE SECTION SUMMARY */}

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-khaki/10 bg-panel px-4 py-3">

                  <span className="text-xs font-semibold">

                    {COMPARISON_TABS.find(
                      (tab) =>
                        tab.id === review.tab
                    )?.label}

                    {" Comparison"}

                  </span>

                  <div className="flex flex-wrap items-center gap-4 text-[11px]">

                    <span className="text-[#A7C799]">

                      +{review.activeSection.added} added

                    </span>

                    <span className="text-red-300">

                      −{review.activeSection.removed} removed

                    </span>

                    <span className="text-muted">

                      {review.activeSection.unchanged} unchanged

                    </span>

                  </div>

                </div>

                {/* VERIFICATION NOTICE */}

                <div className="flex items-start gap-3 rounded-xl border border-khaki/15 bg-military/30 p-4">

                  <ShieldCheck
                    size={23}
                    className="shrink-0 text-khaki"
                  />

                  <div>

                    <h3 className="text-sm font-semibold">

                      Mandatory Verification

                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-muted">

                      Approving replacement does
                      not verify or publish the
                      lesson. Imported content
                      must pass the existing
                      Content Review workflow.

                    </p>

                  </div>

                </div>

              </div>
            )}

        </div>

        {/* ==================================
            FIXED MODAL FOOTER
        ================================== */}

        <footer className="shrink-0 border-t border-khaki/15 bg-panel px-4 py-4 sm:px-6">

          {!review.loading &&
            !review.error &&
            comparison && (
              <label
                className={
                  "mb-4 flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors " +
                  (
                    review.reviewed
                      ? "border-[#A7C799]/25 bg-[#A7C799]/5"
                      : "border-khaki/10 bg-olive/50"
                  )
                }
              >

                <input
                  type="checkbox"
                  checked={review.reviewed}
                  onChange={(event) =>
                    review.setReviewed(
                      event.target.checked
                    )
                  }
                  className="mt-0.5 size-4 shrink-0 accent-khaki"
                />

                <div>

                  <p className="text-xs font-semibold">

                    I have reviewed the
                    incoming lesson changes.

                  </p>

                  <p className="mt-1 text-[11px] leading-relaxed text-muted">

                    I understand that importing
                    this replacement will overwrite
                    the existing draft content.

                  </p>

                </div>

              </label>
            )}

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div className="hidden items-center gap-2 text-[11px] text-muted sm:flex">

              <FileCheck2
                size={16}
                className="text-khaki"
              />

              Row {row.row}

              {" · "}

              Draft replacement review

            </div>

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-xl border border-khaki/15 px-5 py-3 text-xs font-medium text-muted transition hover:bg-military hover:text-cream"
              >

                Cancel

              </button>

              <button
                type="button"
                disabled={!review.canApprove}
                onClick={handleApprove}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-khaki px-5 py-3 text-xs font-semibold text-olive transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35"
              >

                <Check size={17} />

                Approve Replacement

              </button>

            </div>

          </div>

        </footer>

      </div>

    </div>,

    window.document.body
  );
}
