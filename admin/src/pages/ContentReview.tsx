import { useState } from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  ShieldCheck,
  ShieldX,
  RefreshCw,
  Upload,
  Download,
  FilePenLine,
  AlertCircle,
  CircleCheck,
  LoaderCircle,
  LockKeyhole,
  BookOpenCheck,
  RotateCcw,
  Clock3,
  LibraryBig,
} from "lucide-react";

import {
  useContentReview,
} from "../hooks/useContentReview";

import ReviewStatus from
  "../components/verification/ReviewStatus";

import ReviewChecklist from
  "../components/verification/ReviewChecklist";

import ReviewPreview from
  "../components/verification/ReviewPreview";

import type {
  ReviewAction,
} from "../types/verification";

// ========================================
// ACTION CONFIRMATION
// ========================================

const ACTION_CONFIG = {
  verify: {
    title: "Verify Lesson",
    message:
      "Confirm that you have manually reviewed the content and its references. Verification does not publish the lesson.",
    button: "Confirm Verification",
    danger: false,
  },

  reject: {
    title: "Reject Lesson",
    message:
      "This lesson will be marked as rejected and returned to draft. Published content will become unavailable to students.",
    button: "Confirm Rejection",
    danger: true,
  },

  reset: {
    title: "Reset Verification",
    message:
      "This lesson will return to pending review and draft status.",
    button: "Reset Review",
    danger: false,
  },

  publish: {
    title: "Publish Lesson",
    message:
      "This verified lesson will become available in the Student Knowledge Base while its subject remains active.",
    button: "Publish Lesson",
    danger: false,
  },

  unpublish: {
    title: "Unpublish Lesson",
    message:
      "This lesson will no longer be available through the student lesson API. Existing learning progress will be preserved.",
    button: "Unpublish Lesson",
    danger: true,
  },
} satisfies Record<
  ReviewAction,
  {
    title: string;
    message: string;
    button: string;
    danger: boolean;
  }
>;

// ========================================
// DATE FORMAT
// ========================================

function formatDate(
  value: string
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown";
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

// ========================================
// MAIN PAGE
// ========================================

export default function ContentReview() {
  const { topicId } = useParams();

  const {
    topic,
    loading,
    error,
    actionError,
    notice,

    completion,
    checkedItems,
    checklistPercentage,

    hasContent,
    hasValidSources,
    isVerified,
    isPublished,
    isRejected,
    isSubjectActive,

    canVerify,
    canPublish,

    busy,
    processingAction,

    toggleChecklist,
    runAction,
    refresh,
  } = useContentReview(topicId);

  const [confirmAction, setConfirmAction] =
    useState<ReviewAction | null>(null);

  const confirm = async () => {
    if (!confirmAction || busy) return;

    const action = confirmAction;

    setConfirmAction(null);

    await runAction(action);
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="review-page">

        <div className="review-panel animate-pulse">

          <div className="h-4 w-40 bg-military rounded" />

          <div className="h-10 w-2/3 bg-military rounded" />

          <div className="h-4 w-1/3 bg-military rounded" />

        </div>

        <div className="review-workspace">

          <div className="review-panel min-h-100 animate-pulse" />

          <div className="review-panel min-h-80 animate-pulse" />

        </div>

      </div>
    );
  }

  // ========================================
  // ERROR
  // ========================================

  if (error || !topic) {
    return (
      <div className="review-page">

        <Link
          to="/verification"
          className="review-back-link"
        >

          <ArrowLeft size={17} />

          Back to Review Centre

        </Link>

        <section className="studio-empty-state">

          <AlertCircle
            size={40}
            className="text-red-400"
          />

          <h2 className="font-heading text-3xl font-bold">

            Unable to load lesson

          </h2>

          <p className="text-sm text-muted">

            {error ||
              "The requested topic could not be found."}

          </p>

          <button
            type="button"
            onClick={refresh}
            className="studio-editor-button"
          >

            <RefreshCw size={16} />

            Retry

          </button>

        </section>

      </div>
    );
  }

  // ========================================
  // MAIN WORKSPACE
  // ========================================

  return (
    <div className="review-page">

      {/* NAVIGATION */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        {busy ? (
          <span className="review-back-link opacity-50">

            <ArrowLeft size={17} />

            Back to Review Centre

          </span>
        ) : (
          <Link
            to="/verification"
            className="review-back-link"
          >

            <ArrowLeft size={17} />

            Back to Review Centre

          </Link>
        )}

        <div className="flex items-center gap-3">

          <button
            type="button"
            disabled={busy}
            onClick={refresh}
            className="studio-secondary-button"
          >

            <RefreshCw size={16} />

            Refresh

          </button>

          {!busy && (
            <Link
              to={`/topics/${topic._id}/lesson`}
              className="studio-editor-button"
            >

              <FilePenLine size={16} />

              Edit Lesson

            </Link>
          )}

        </div>

      </div>

      {/* TOPIC HEADER */}

      <section className="review-panel">

        <div className="flex flex-wrap items-start justify-between gap-4">

          <div className="min-w-0 flex-1">

            <p className="review-eyebrow">

              {topic.subject?.name ||
                "Unknown Subject"}

              {" / Lesson Review"}

            </p>

            <h1 className="font-malayalam text-2xl md:text-3xl font-bold mt-4 leading-relaxed">

              {topic.titleMl ||
                topic.title}

            </h1>

            {topic.title !== topic.titleMl && (
              <p className="text-sm text-muted mt-2">

                {topic.title}

              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted mt-4">

              <span className="capitalize">

                {topic.difficulty}

              </span>

              <span className="flex items-center gap-1.5">

                <Clock3 size={14} />

                {topic.estimatedMinutes} min

              </span>

              <span className="flex items-center gap-1.5">

                <LibraryBig size={14} />

                {topic.sourceType}

              </span>

              {topic.examTypes?.map(
                (exam) => (
                  <span
                    key={exam}
                    className="px-2 py-1 rounded border border-military text-khaki"
                  >

                    {exam}

                  </span>
                )
              )}

            </div>

          </div>

          <ReviewStatus
            verificationStatus={
              topic.verificationStatus
            }
            status={topic.status}
          />

        </div>

        <div className="review-topic-meta">

          <div>

            <p className="text-xs text-muted">

              Last Updated

            </p>

            <p className="text-sm mt-1">

              {formatDate(topic.updatedAt)}

            </p>

          </div>

          <div>

            <p className="text-xs text-muted">

              Content Completion

            </p>

            <p className="text-sm text-khaki font-semibold mt-1">

              {completion?.percentage ?? 0}%

              {" · "}

              {completion?.completedSections ?? 0}/5 sections

            </p>

          </div>

          <div>

            <p className="text-xs text-muted">

              Student Availability

            </p>

            <p
              className={`
                text-sm font-semibold mt-1
                ${
                  isPublished &&
                  isVerified &&
                  isSubjectActive
                    ? "text-emerald-400"
                    : "text-muted"
                }
              `}
            >

              {isPublished &&
              isVerified &&
              isSubjectActive
                ? "Available"
                : "Not Available"}

            </p>

          </div>

        </div>

      </section>

      {/* NOTIFICATIONS */}

      {notice && (
        <div
          role="status"
          className="review-success-banner"
        >

          <CircleCheck size={19} />

          {notice}

        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="studio-error-banner"
        >

          <AlertCircle size={19} />

          {actionError}

        </div>
      )}

      {busy && (
        <div
          role="status"
          className="review-info-banner"
        >

          <LoaderCircle
            size={17}
            className="animate-spin"
          />

          Processing {processingAction}...

        </div>
      )}

      {/* VALIDATION WARNINGS */}

      {!hasContent && (
        <div className="review-warning-banner">

          <AlertCircle size={17} />

          Main lesson content is required
          before verification.

        </div>
      )}

      {!hasValidSources && (
        <div className="review-warning-banner">

          <AlertCircle size={17} />

          Add at least one valid source
          reference. Every reference must
          have a title.

        </div>
      )}

      {!isSubjectActive && (
        <div className="review-warning-banner">

          <AlertCircle size={17} />

          This subject is inactive or missing.
          Publishing is unavailable.

        </div>
      )}

      {/* REVIEW WORKSPACE */}

      <div className="review-workspace">

        {/* LEFT - CONTENT */}

        <div className="min-w-0">

          <ReviewPreview
            key={`${topic._id}-${topic.updatedAt}`}
            topic={topic}
          />

        </div>

        {/* RIGHT - REVIEW ACTIONS */}

        <aside className="review-workspace-sidebar">

          {!isVerified && (
            <ReviewChecklist
              checkedItems={checkedItems}
              percentage={
                checklistPercentage
              }
              disabled={busy}
              onToggle={toggleChecklist}
            />
          )}

          {isVerified && (
            <section className="review-panel">

              <div className="flex items-center gap-3">

                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">

                  <ShieldCheck size={24} />

                </div>

                <div>

                  <h2 className="font-heading text-xl font-bold">

                    Verified Lesson

                  </h2>

                  <p className="text-xs text-muted mt-1">

                    Verification status approved

                  </p>

                </div>

              </div>

              <p className="text-xs text-muted leading-relaxed">

                Editing the lesson content will
                return it to pending verification
                and draft status.

              </p>

            </section>
          )}

          {/* VERIFICATION ACTIONS */}

          <section className="review-panel">

            <h2 className="font-heading text-xl font-bold">

              Verification Actions

            </h2>

            {!isVerified && (
              <button
                type="button"
                disabled={!canVerify}
                onClick={() =>
                  setConfirmAction("verify")
                }
                className="review-action-button review-action-verify"
              >

                <ShieldCheck size={18} />

                Verify Lesson

              </button>
            )}

            {!canVerify && !isVerified && (
              <div className="flex items-start gap-2 text-[11px] text-muted">

                <LockKeyhole
                  size={14}
                  className="shrink-0"
                />

                Complete the checklist and
                required content to verify.

              </div>
            )}

            {!isRejected && (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  setConfirmAction("reject")
                }
                className="review-action-button review-action-danger"
              >

                <ShieldX size={18} />

                Reject Lesson

              </button>
            )}

            {topic.verificationStatus !==
              "pending" && (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  setConfirmAction("reset")
                }
                className="review-action-button review-action-neutral"
              >

                <RotateCcw size={17} />

                Reset to Pending

              </button>
            )}

            {isRejected && (
              <p className="text-xs text-muted leading-relaxed">

                This lesson has been rejected.
                Edit the content or complete a
                fresh review before verifying.

              </p>
            )}

          </section>

          {/* PUBLISHING ACTIONS */}

          <section className="review-panel">

            <div className="flex items-center gap-2">

              <BookOpenCheck
                size={20}
                className="text-khaki"
              />

              <h2 className="font-heading text-xl font-bold">

                Publishing

              </h2>

            </div>

            {isPublished ? (
              <>

                <div className="review-info-banner">

                  <CircleCheck size={17} />

                  Publication status: Published

                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    setConfirmAction(
                      "unpublish"
                    )
                  }
                  className="review-action-button review-action-danger"
                >

                  <Download size={18} />

                  Unpublish Lesson

                </button>

              </>
            ) : (
              <>

                <p className="text-xs text-muted leading-relaxed">

                  Publish verified learning
                  materials to the Student
                  Knowledge Base.

                </p>

                <button
                  type="button"
                  disabled={!canPublish}
                  onClick={() =>
                    setConfirmAction(
                      "publish"
                    )
                  }
                  className="review-action-button review-action-publish"
                >

                  <Upload size={18} />

                  Publish Lesson

                </button>

                {!canPublish && (
                  <div className="flex items-start gap-2 text-[11px] text-muted">

                    <LockKeyhole
                      size={14}
                      className="shrink-0"
                    />

                    Requires verified content,
                    valid references and an
                    active subject.

                  </div>
                )}

              </>
            )}

          </section>

        </aside>

      </div>

      {/* CONFIRMATION DIALOG */}

      {confirmAction && (
        <div className="review-modal-overlay">

          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="review-dialog-title"
            aria-describedby="review-dialog-description"
            className="review-modal"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setConfirmAction(null);
              }

              if (event.key === "Tab") {
                const buttons =
                  event.currentTarget.querySelectorAll(
                    "button:not(:disabled)"
                  );

                const first = buttons[0] as
                  HTMLButtonElement | undefined;

                const last = buttons[
                  buttons.length - 1
                ] as HTMLButtonElement | undefined;

                if (
                  event.shiftKey &&
                  document.activeElement === first
                ) {
                  event.preventDefault();
                  last?.focus();
                } else if (
                  !event.shiftKey &&
                  document.activeElement === last
                ) {
                  event.preventDefault();
                  first?.focus();
                }
              }
            }}
          >

            <div
              className={`
                w-14 h-14 rounded-xl
                flex items-center justify-center
                ${
                  ACTION_CONFIG[confirmAction].danger
                    ? "bg-red-500/10 text-red-400"
                    : "bg-military text-khaki"
                }
              `}
            >

              <AlertCircle size={28} />

            </div>

            <h2
              id="review-dialog-title"
              className="font-heading text-3xl font-bold"
            >

              {ACTION_CONFIG[confirmAction].title}

            </h2>

            <p
              id="review-dialog-description"
              className="text-sm text-muted leading-relaxed"
            >

              {ACTION_CONFIG[confirmAction].message}

            </p>

            <div className="review-modal-actions">

              <button
                type="button"
                autoFocus
                onClick={() =>
                  setConfirmAction(null)
                }
                className="studio-secondary-button"
              >

                Cancel

              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => void confirm()}
                className={`
                  review-action-button
                  ${
                    ACTION_CONFIG[confirmAction].danger
                      ? "review-action-danger"
                      : "review-action-publish"
                  }
                `}
              >

                {ACTION_CONFIG[confirmAction].button}

              </button>

            </div>

          </section>

        </div>
      )}

    </div>
  );
}