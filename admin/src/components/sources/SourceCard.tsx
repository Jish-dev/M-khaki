
import {
  Archive,
  BookOpen,
  Building2,
  ExternalLink,
  Eye,
  FileText,
  Globe2,
  Landmark,
  Languages,
  LibraryBig,
  LoaderCircle,
  Newspaper,
  Pencil,
  RotateCcw,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import SourceStatus from "./SourceStatus";

import {
  SOURCE_TYPE_LABELS,
  SOURCE_LANGUAGE_LABELS,
  type LibrarySource,
} from "../../types/source";

interface Props {
  source: LibrarySource;
  processing: boolean;
  disabled?: boolean;

  onView: () => void;
  onEdit: () => void;
  onReview: () => void;
  onToggleStatus: () => void;
}

const sourceIcons = {
  scert: BookOpen,
  ncert: LibraryBig,
  "psc-official": Landmark,
  government: Building2,
  "reference-book": BookOpen,
  "current-affairs": Newspaper,
  other: FileText,
};

function safeUrl(value: string) {
  try {
    const url = new URL(value);

    return (
      ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    )
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export default function SourceCard({
  source,
  processing,
  disabled = false,
  onView,
  onEdit,
  onReview,
  onToggleStatus,
}: Props) {
  const Icon =
    sourceIcons[source.sourceType] || FileText;

  const isArchived =
    source.status === "archived";

  const url = safeUrl(source.url);

  const pages = source.pageFrom
    ? source.pageTo &&
      source.pageTo !== source.pageFrom
      ? `${source.pageFrom}–${source.pageTo}`
      : String(source.pageFrom)
    : null;

  return (
    <article className="sl-source-card">
      <div className="sl-card-top">
        <div className="sl-source-icon">
          <Icon size={23} />
        </div>

        <SourceStatus
          verificationStatus={
            source.verificationStatus
          }
          status={source.status}
        />
      </div>

      <div className="sl-card-category">
        {SOURCE_TYPE_LABELS[source.sourceType]}
      </div>

      <h3 className="sl-card-title">
        {source.title}
      </h3>

      {source.titleMl && (
        <p className="sl-card-malayalam">
          {source.titleMl}
        </p>
      )}

      <div className="sl-card-meta">
        <span>
          <BookOpen size={14} />
          {source.subject?.name || "General"}
        </span>

        <span>
          <Languages size={14} />
          {SOURCE_LANGUAGE_LABELS[source.language]}
        </span>

        {source.author && (
          <span>
            <UserRound size={14} />
            {source.author}
          </span>
        )}

        {pages && (
          <span>
            <FileText size={14} />
            Page {pages}
          </span>
        )}
      </div>

      {source.description && (
        <p className="sl-card-description">
          {source.description}
        </p>
      )}

      {source.tags.length > 0 && (
        <div className="sl-tags">
          {source.tags.slice(0, 4).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}

          {source.tags.length > 4 && (
            <span>
              +{source.tags.length - 4}
            </span>
          )}
        </div>
      )}

      <div className="sl-card-footer">
        <div className="sl-card-date">
          <Globe2 size={13} />

          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Reference link
              <ExternalLink size={12} />
            </a>
          ) : (
            <span>Offline reference</span>
          )}
        </div>

        <div className="sl-card-actions">
          <button
            type="button"
            className="sl-icon-button"
            title="View source"
            aria-label="View source"
            onClick={onView}
          >
            <Eye size={17} />
          </button>

          {!isArchived && (
            <>
              <button
                type="button"
                className="sl-icon-button"
                title="Edit source"
                aria-label="Edit source"
                disabled={disabled}
                onClick={onEdit}
              >
                <Pencil size={16} />
              </button>

              <button
                type="button"
                className="sl-icon-button"
                title="Review source"
                aria-label="Review source"
                disabled={disabled}
                onClick={onReview}
              >
                <ShieldCheck size={17} />
              </button>
            </>
          )}

          <button
            type="button"
            className="sl-icon-button"
            title={
              isArchived
                ? "Restore source"
                : "Archive source"
            }
            aria-label={
              isArchived
                ? "Restore source"
                : "Archive source"
            }
            disabled={processing || disabled}
            onClick={onToggleStatus}
          >
            {processing ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : isArchived ? (
              <RotateCcw size={16} />
            ) : (
              <Archive size={16} />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
