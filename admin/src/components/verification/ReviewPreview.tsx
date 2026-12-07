import { useState } from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  BookOpen,
  NotebookPen,
  ListChecks,
  Lightbulb,
  LibraryBig,
  ExternalLink,
  FileText,
  AlertCircle,
} from "lucide-react";

import type {
  StudioTopicDetails,
} from "../../types/lessonStudio";

import type {
  ReviewTab,
} from "../../types/verification";

interface ReviewPreviewProps {
  topic: StudioTopicDetails;
}

const TABS = [
  {
    id: "lesson",
    label: "Lesson",
    icon: BookOpen,
  },
  {
    id: "notes",
    label: "Short Notes",
    icon: NotebookPen,
  },
  {
    id: "points",
    label: "Key Points",
    icon: ListChecks,
  },
  {
    id: "facts",
    label: "Important Facts",
    icon: Lightbulb,
  },
  {
    id: "sources",
    label: "Sources",
    icon: LibraryBig,
  },
] as const;

// ========================================
// SAFE SOURCE URL
// ========================================

function getSafeUrl(
  value?: string
): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);

    if (
      url.protocol === "https:" ||
      url.protocol === "http:"
    ) {
      return url.href;
    }

    return null;

  } catch {
    return null;
  }
}

// ========================================
// EMPTY CONTENT
// ========================================

function EmptyContent({
  message,
}: {
  message: string;
}) {
  return (
    <div className="review-preview-empty">

      <FileText
        size={36}
        className="text-muted"
      />

      <p className="text-sm text-muted">

        {message}

      </p>

    </div>
  );
}

// ========================================
// MARKDOWN RENDERER
// ========================================

function MarkdownContent({
  content,
}: {
  content: string;
}) {
  return (
    <div className="review-markdown font-malayalam">

      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          a: ({ href, children }) => {
            const url = getSafeUrl(href);

            return url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {children}
              </a>
            ) : (
              <span>{children}</span>
            );
          },

          img: ({ alt }) => (
            <span className="text-muted">

              [Image: {alt || "Preview unavailable"}]

            </span>
          ),

          table: ({ children }) => (
            <div className="overflow-x-auto">

              <table>{children}</table>

            </div>
          ),
        }}
      >

        {content}

      </ReactMarkdown>

    </div>
  );
}

// ========================================
// NOTES / POINTS / FACTS
// ========================================

function ReviewList({
  items,
  emptyMessage,
}: {
  items?: string[];
  emptyMessage: string;
}) {
  const validItems =
    items?.filter(
      (item) => item.trim()
    ) || [];

  if (validItems.length === 0) {
    return (
      <EmptyContent
        message={emptyMessage}
      />
    );
  }

  return (
    <div className="space-y-3">

      {validItems.map((item, index) => (
        <div
          key={index}
          className="review-content-item"
        >

          <span className="review-content-number">

            {String(index + 1).padStart(
              2,
              "0"
            )}

          </span>

          <div className="min-w-0 flex-1">

            <MarkdownContent
              content={item}
            />

          </div>

        </div>
      ))}

    </div>
  );
}

// ========================================
// MAIN COMPONENT
// ========================================

export default function ReviewPreview({
  topic,
}: ReviewPreviewProps) {
  const [activeTab, setActiveTab] =
    useState<ReviewTab>("lesson");

  const sources = topic.sources || [];

  return (
    <section className="review-panel review-preview-panel">

      <div>

        <p className="text-[10px] uppercase tracking-[0.18em] text-khaki">

          Student Content Preview

        </p>

        <h2 className="font-heading text-2xl font-bold mt-2">

          Lesson Review

        </h2>

        <p className="text-xs text-muted mt-2">

          Inspect all learning materials before
          approving this lesson.

        </p>

      </div>

      {/* TABS */}

      <div
        className="review-preview-tabs"
        role="tablist"
        aria-label="Lesson content sections"
      >

        {TABS.map((tab) => {
          const Icon = tab.icon;

          const active =
            activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="review-preview-content"
              onClick={() =>
                setActiveTab(tab.id)
              }
              className={`
                review-preview-tab
                ${
                  active
                    ? "review-preview-tab-active"
                    : ""
                }
              `}
            >

              <Icon size={16} />

              {tab.label}

            </button>
          );
        })}

      </div>

      {/* CONTENT */}

      <div
        id="review-preview-content"
        role="tabpanel"
        className="review-preview-content"
      >

        {activeTab === "lesson" && (
          topic.content?.trim() ? (
            <MarkdownContent
              content={topic.content}
            />
          ) : (
            <EmptyContent
              message="Main lesson content has not been written."
            />
          )
        )}

        {activeTab === "notes" && (
          <ReviewList
            items={topic.shortNotes}
            emptyMessage="No short notes available."
          />
        )}

        {activeTab === "points" && (
          <ReviewList
            items={topic.keyPoints}
            emptyMessage="No key points available."
          />
        )}

        {activeTab === "facts" && (
          <ReviewList
            items={topic.importantFacts}
            emptyMessage="No important facts available."
          />
        )}

        {/* SOURCE REVIEW */}

        {activeTab === "sources" && (
          sources.length === 0 ? (
            <EmptyContent
              message="No source references have been added."
            />
          ) : (
            <div className="space-y-4">

              {sources.map(
                (source, index) => {
                  const url =
                    getSafeUrl(source.url);

                  return (
                    <article
                      key={index}
                      className="review-source-card"
                    >

                      <div className="flex items-start gap-3">

                        <div className="review-source-icon">

                          <LibraryBig
                            size={21}
                          />

                        </div>

                        <div className="min-w-0 flex-1">

                          <p className="text-[10px] uppercase tracking-wider text-muted">

                            Reference {index + 1}

                          </p>

                          <h3 className="font-malayalam text-sm font-semibold mt-2 wrap-break-word">

                            {source.title ||
                              "Missing source title"}

                          </h3>

                          {source.page !== undefined && (
                            <p className="text-xs text-muted mt-2">

                              Page {source.page}

                            </p>
                          )}

                          {url ? (
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-xs text-khaki mt-3 hover:underline"
                            >

                              Open Reference

                              <ExternalLink
                                size={13}
                              />

                            </a>
                          ) : (
                            <p className="text-xs text-muted mt-3">

                              {source.url
                                ? "Invalid or unsupported URL"
                                : "Offline reference — check manually"}

                            </p>
                          )}

                        </div>

                      </div>

                    </article>
                  );
                }
              )}

              <div className="flex items-start gap-2 text-xs text-muted leading-relaxed">

                <AlertCircle
                  size={16}
                  className="text-khaki shrink-0"
                />

                <p>

                  Adding a reference does not
                  prove factual accuracy.
                  Open and inspect each source
                  before verifying the lesson.

                </p>

              </div>

            </div>
          )
        )}

      </div>

    </section>
  );
}