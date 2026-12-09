
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  LoaderCircle,
  RotateCcw,
  ShieldCheck,
  ShieldX,
  X,
} from "lucide-react";

import SourceStatus from "./SourceStatus";

import {
  SOURCE_TYPE_LABELS,
  SOURCE_LANGUAGE_LABELS,
  type SourceDetails,
  type SourceVerificationStatus,
} from "../../types/source";

import {
  getSourceById,
  verifySource,
} from "../../services/sourceService";

import { getApiError } from "../../services/api";

interface Props {
  source: SourceDetails;
  mode: "view" | "review";
  onClose: () => void;
  onSaved: (message: string) => void;
}

const REVIEW_CHECKLIST = [
  {
    id: "authenticity",
    title: "Source authenticity",
    description:
      "The original publication or reference is genuine.",
  },
  {
    id: "accuracy",
    title: "Factual accuracy",
    description:
      "The excerpt has been checked against the original source.",
  },
  {
    id: "relevance",
    title: "PSC syllabus relevance",
    description:
      "The material is relevant to the intended examination.",
  },
  {
    id: "reference",
    title: "Reference details",
    description:
      "Title, author, publisher, URL and pages are accurate where applicable.",
  },
  {
    id: "permission",
    title: "Content usage",
    description:
      "The material is permitted for storage and AI processing.",
  },
];

function safeReferenceUrl(value: string) {
  try {
    const url = new URL(value);

    if (
      ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    ) {
      return url.href;
    }
  } catch {
    // Invalid URL.
  }

  return null;
}

export default function SourceReview({
  source,
  mode,
  onClose,
  onSaved,
}: Props) {
  const [checked, setChecked] = useState<
    string[]
  >([]);

  const [notes, setNotes] = useState(
    source.verificationNotes || ""
  );

  const [processing, setProcessing] =
    useState<SourceVerificationStatus | null>(
      null
    );

  const [error, setError] = useState("");

  const lock = useRef(false);

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const allChecked =
    checked.length === REVIEW_CHECKLIST.length;

  const isArchived =
    source.status === "archived";

  const isReview =
    mode === "review" && !isArchived;

  const hasReferenceDetails = Boolean(
    source.url ||
    source.author ||
    source.publisher
  );

  const canVerify =
    allChecked &&
    hasReferenceDetails &&
    source.excerpt.trim().length >= 30 &&
    (!source.subject || source.subject.isActive);

  const url = safeReferenceUrl(source.url);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => dialog?.close();
  }, []);

  function closeReview() {
    if (lock.current) return;

    if (
      isReview &&
      (
        checked.length > 0 ||
        notes !== (source.verificationNotes || "")
      ) &&
      !window.confirm(
        "Discard this unfinished source review?"
      )
    ) {
      return;
    }

    onClose();
  }

  function toggleCheck(id: string) {
    setChecked((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  async function submitReview(
    status: SourceVerificationStatus
  ) {
    if (lock.current || !isReview) return;

    setError("");

    if (status === "verified" && !canVerify) {
      setError(
        "Complete all verification requirements first."
      );

      return;
    }

    if (
      status === "rejected" &&
      !notes.trim()
    ) {
      setError(
        "Enter a rejection reason."
      );

      return;
    }

    const messages = {
      verified:
        "Confirm that you manually reviewed this reference material?",
      rejected:
        "Reject this source and block Mithra AI selection?",
      pending:
        "Reset this source to pending verification?",
    };

    if (!window.confirm(messages[status])) {
      return;
    }

    lock.current = true;
    setProcessing(status);

    try {
      const latest = await getSourceById(
        source._id
      );

      if (
        latest.updatedAt !== source.updatedAt ||
        latest.status !== "active"
      ) {
        setChecked([]);

        setError(
          "Source content has changed. Close and reopen this review."
        );

        return;
      }

      const response = await verifySource(
        source._id,
        {
          verificationStatus: status,
          verificationNotes: notes.trim(),
          confirmed:
            status === "verified" && allChecked,
        }
      );

      onSaved(
        response.message ||
          "Source verification updated."
      );
    } catch (error) {
      setError(
        getApiError(
          error,
          "Unable to update verification."
        )
      );
    } finally {
      lock.current = false;
      setProcessing(null);
    }
  }

  const metadata = [
    {
      label: "Source type",
      value: SOURCE_TYPE_LABELS[source.sourceType],
    },
    {
      label: "Language",
      value: SOURCE_LANGUAGE_LABELS[source.language],
    },
    {
      label: "Subject",
      value: source.subject?.name || "General",
    },
    {
      label: "Author",
      value: source.author || "Not specified",
    },
    {
      label: "Publisher",
      value: source.publisher || "Not specified",
    },
    {
      label: "Edition",
      value: source.edition || "Not specified",
    },
    {
      label: "Publication year",
      value: source.publicationYear || "Not specified",
    },
    {
      label: "Page range",
      value: source.pageFrom
        ? `${source.pageFrom}${
            source.pageTo
              ? `–${source.pageTo}`
              : ""
          }`
        : "Not specified",
    },
  ];

  return (
    <dialog
      ref={dialogRef}
      className="sl-dialog sl-review-dialog"
      aria-labelledby="source-review-title"
      onCancel={(event) => {
        event.preventDefault();
        closeReview();
      }}
    >
      <div className="sl-modal-header">
        <div className="sl-modal-heading">
          <div className="sl-source-icon">
            {isReview ? (
              <ShieldCheck size={22} />
            ) : (
              <BookOpen size={22} />
            )}
          </div>

          <div>
            <h2 id="source-review-title">
              {isReview
                ? "Source Verification"
                : "Reference Preview"}
            </h2>

            <p>Mission Khaki Intelligence</p>
          </div>
        </div>

        <button
          type="button"
          className="sl-icon-button"
          aria-label="Close review"
          disabled={Boolean(processing)}
          onClick={closeReview}
        >
          <X size={21} />
        </button>
      </div>

      <div className="sl-modal-body">
        {error && (
          <div
            className="sl-alert sl-alert-error"
            role="alert"
          >
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        <div className="sl-review-title">
          <div>
            <h3>{source.title}</h3>

            {source.titleMl && (
              <p className="sl-ml">
                {source.titleMl}
              </p>
            )}
          </div>

          <SourceStatus
            status={source.status}
            verificationStatus={
              source.verificationStatus
            }
          />
        </div>

        <div className="sl-metadata-grid">
          {metadata.map((item) => (
            <div key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>

        {url && (
          <a
            className="sl-reference-link"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Original Reference
            <ExternalLink size={15} />
          </a>
        )}

        {source.description && (
          <p className="sl-help">
            {source.description}
          </p>
        )}

        <div className="sl-section-heading">
          <BookOpen size={18} />
          Reference Excerpt
        </div>

        <div
          className="sl-excerpt-preview sl-ml w-full shrink-0 whitespace-pre-wrap break-words overflow-y-auto"
          style={{
            minHeight: 200,
            maxHeight: 420,
            height: "auto",
            flexShrink: 0,
            overflowY: "auto",
          }}
        >
          {source.excerpt}
        </div>

        <div className="sl-editor-meta">
          <span>
            {source.excerpt.length.toLocaleString()}
            {" characters"}
          </span>

          <span>
            {
              source.excerpt
                .trim()
                .split(/\s+/)
                .filter(Boolean).length
            } words
          </span>
        </div>

        {source.tags.length > 0 && (
          <div className="sl-tags">
            {source.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}

        {source.verifiedAt && (
          <p className="sl-help">
            Verified on{" "}
            {new Date(
              source.verifiedAt
            ).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            })}
          </p>
        )}

        {isReview ? (
          <>
            <div className="sl-section-heading">
              <ShieldCheck size={18} />
              Manual Verification Checklist
            </div>

            <div className="sl-review-progress">
              <span>
                {checked.length} of{" "}
                {REVIEW_CHECKLIST.length} completed
              </span>

              <strong>
                {Math.round(
                  checked.length /
                    REVIEW_CHECKLIST.length *
                    100
                )}%
              </strong>
            </div>

            <div className="sl-progress-track">
              <div
                className="sl-progress-fill"
                style={{
                  width: `${
                    checked.length /
                    REVIEW_CHECKLIST.length *
                    100
                  }%`,
                }}
              />
            </div>

            <div className="sl-checklist">
              {REVIEW_CHECKLIST.map((item) => (
                <label
                  key={item.id}
                  className="sl-checklist-item"
                >
                  <input
                    type="checkbox"
                    checked={checked.includes(
                      item.id
                    )}
                    disabled={Boolean(processing)}
                    onChange={() =>
                      toggleCheck(item.id)
                    }
                  />

                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                  </div>
                </label>
              ))}
            </div>

            {!hasReferenceDetails && (
              <div className="sl-alert sl-alert-warning">
                Add a reference URL, author or
                publisher before verification.
              </div>
            )}

            {source.subject &&
              !source.subject.isActive && (
                <div className="sl-alert sl-alert-warning">
                  The related subject is inactive.
                  Activate it before verification.
                </div>
              )}

            <label className="sl-field">
              Verification notes
              <textarea
                className="sl-input"
                rows={4}
                maxLength={2000}
                value={notes}
                disabled={Boolean(processing)}
                onChange={(event) =>
                  setNotes(event.target.value)
                }
                placeholder="Review notes or rejection reason..."
              />
            </label>

            <p className="sl-help">
              Verified sources become eligible
              for Mithra AI selection. Generated
              lessons still require separate
              content verification.
            </p>
          </>
        ) : (
          source.verificationNotes && (
            <div className="sl-alert">
              {source.verificationNotes}
            </div>
          )
        )}
      </div>

      <div className="sl-modal-footer">
        <button
          type="button"
          className="sl-secondary-button"
          disabled={Boolean(processing)}
          onClick={closeReview}
        >
          Close
        </button>

        {isReview && (
          <div className="sl-button-group">
            <button
              type="button"
              className="sl-secondary-button"
              disabled={
                Boolean(processing) ||
                source.verificationStatus === "pending"
              }
              onClick={() =>
                void submitReview("pending")
              }
            >
              <RotateCcw size={15} />
              Reset
            </button>

            <button
              type="button"
              className="sl-danger-button"
              disabled={
                Boolean(processing) ||
                !notes.trim()
              }
              onClick={() =>
                void submitReview("rejected")
              }
            >
              <ShieldX size={16} />
              Reject
            </button>

            <button
              type="button"
              className="sl-primary-button"
              disabled={
                Boolean(processing) ||
                !canVerify
              }
              onClick={() =>
                void submitReview("verified")
              }
            >
              {processing ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <CheckCircle2 size={17} />
              )}

              Verify Source
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
