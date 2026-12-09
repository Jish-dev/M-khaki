
import { useState } from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  BookOpen,
  NotebookPen,
  ListChecks,
  Lightbulb,
  ClipboardList,
  LibraryBig,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  FileText,
  Clock3,
  Database,
  ExternalLink,
} from "lucide-react";

import type {
  GeneratedLesson,
} from "../../types/ai";

// ========================================
// PREVIEW TABS
// ========================================

const tabs = [
  {
    id: "lesson",
    label: "Lesson",
    icon: BookOpen,
  },
  {
    id: "notes",
    label: "Notes",
    icon: NotebookPen,
  },
  {
    id: "points",
    label: "Key Points",
    icon: ListChecks,
  },
  {
    id: "facts",
    label: "Facts",
    icon: Lightbulb,
  },
  {
    id: "questions",
    label: "Questions",
    icon: ClipboardList,
  },
  {
    id: "sources",
    label: "Sources",
    icon: LibraryBig,
  },
] as const;

type Tab = typeof tabs[number]["id"];

// ========================================
// SAFE REFERENCE URL
// ========================================

function safeReferenceUrl(value?: string) {
  if (!value) return null;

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
    // Invalid reference URL.
  }

  return null;
}

// ========================================
// FORMAT DATE
// ========================================

function formatSourceDate(value?: string) {
  if (!value) return "Unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

// ========================================
// MARKDOWN RENDERER
// ========================================

function Markdown({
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
          img: ({ alt }) => (
            <span>
              [Image: {alt || "Unavailable"}]
            </span>
          ),

          a: ({ children }) => (
            <span>{children}</span>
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
// REFERENCE SUMMARY
// ========================================

function ReferenceSummary({
  lesson,
}: {
  lesson: GeneratedLesson;
}) {
  const libraryCount =
    lesson.referenceSummary?.librarySources ??
    lesson.resolvedSources?.length ??
    0;

  const totalCount =
    lesson.referenceSummary?.totalReferences ??
    lesson.sources.length;

  const manualCount =
    lesson.referenceSummary?.manualReferences ??
    Math.max(0, totalCount - libraryCount);

  const hasSourceMetadata =
    lesson.referenceSummary !== undefined ||
    lesson.resolvedSources !== undefined;

  return (
    <section className="rounded-xl border border-khaki/15 bg-olive p-4">

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-military text-khaki">
            <Database size={19} />
          </div>

          <div>
            <h3 className="font-heading text-xl font-bold">
              Reference Summary
            </h3>

            <p className="text-[11px] text-muted">
              Source grounding information
            </p>
          </div>

        </div>

        <strong className="font-heading text-3xl font-bold text-khaki">
          {totalCount}
        </strong>

      </div>

      {hasSourceMetadata ? (
        <div className="mt-4 grid grid-cols-2 gap-3">

          <div className="rounded-xl border border-khaki/10 bg-panel p-4">

            <ShieldCheck
              size={19}
              className="text-[#A7C799]"
            />

            <p className="mt-3 font-heading text-3xl font-bold text-cream">
              {libraryCount}
            </p>

            <p className="mt-1 text-[11px] text-muted">
              Library Sources
            </p>

          </div>

          <div className="rounded-xl border border-khaki/10 bg-panel p-4">

            <FileText
              size={19}
              className="text-khaki"
            />

            <p className="mt-3 font-heading text-3xl font-bold text-cream">
              {manualCount}
            </p>

            <p className="mt-1 text-[11px] text-muted">
              Manual References
            </p>

          </div>

        </div>
      ) : (
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Source classification is unavailable
          for this generation.
        </p>
      )}

    </section>
  );
}

// ========================================
// SOURCE REFERENCE CARDS
// ========================================

function SourceReferences({
  lesson,
}: {
  lesson: GeneratedLesson;
}) {
  const resolvedSources =
    lesson.resolvedSources ?? [];

  const hasSourceMetadata =
    lesson.resolvedSources !== undefined;

  const truncatedCount =
    resolvedSources.filter(
      (source) => source.isTruncated
    ).length;

  return (
    <div className="space-y-4">

      <ReferenceSummary lesson={lesson} />

      {/* TRUNCATION WARNING */}

      {truncatedCount > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">

          <AlertTriangle
            size={18}
            className="shrink-0 text-amber-300"
          />

          <div>
            <p className="text-xs font-semibold text-amber-200">
              Reference Length Limit
            </p>

            <p className="mt-1 text-xs leading-relaxed text-muted">
              {truncatedCount} library{" "}
              {truncatedCount === 1
                ? "reference was"
                : "references were"}{" "}
              truncated to the generation limit
              of 12,000 characters per reference.
            </p>
          </div>

        </div>
      )}

      {/* REFERENCES HEADER */}

      <div className="flex items-center justify-between gap-3">

        <h3 className="font-heading text-xl font-bold">
          Reference Materials
        </h3>

        <span className="text-[11px] text-muted">
          {lesson.sources.length} references
        </span>

      </div>

      {/* EMPTY STATE */}

      {lesson.sources.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-khaki/15 py-10 text-center">

          <LibraryBig
            size={30}
            className="text-muted"
          />

          <h3 className="font-heading text-xl font-bold">
            No References Available
          </h3>

          <p className="text-xs text-muted">
            Reference information was not returned.
          </p>

        </div>
      )}

      {/* SOURCE CARDS */}

      {lesson.sources.map((source, index) => {
        // The backend places resolved library
        // references before manual references.
        const librarySource =
          resolvedSources[index];

        const isLibrarySource =
          Boolean(librarySource);

        const sourceNumber = `S${index + 1}`;

        // Avoid displaying [S1] twice.
        const displayTitle =
          source.title.replace(
            /^\[S\d+\]\s*/i,
            ""
          );

        const referenceUrl =
          safeReferenceUrl(source.url);

        return (
          <article
            key={
              librarySource?.sourceId ??
              `${sourceNumber}-${index}`
            }
            className={
              "min-w-0 rounded-xl border p-4 " +
              (
                isLibrarySource
                  ? "border-[#A7C799]/20 bg-military/20"
                  : "border-khaki/10 bg-olive"
              )
            }
          >

            <div className="flex items-start gap-3">

              {/* SOURCE NUMBER */}

              <div className="grid size-10 shrink-0 place-items-center rounded-lg border border-khaki/10 bg-military font-heading text-lg font-bold text-khaki">
                {sourceNumber}
              </div>

              <div className="min-w-0 flex-1">

                {/* SOURCE TYPE */}

                {isLibrarySource ? (
                  <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#A7C799]">

                    <ShieldCheck size={14} />

                    Verified Library Source

                  </div>
                ) : (
                  <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">

                    <FileText size={14} />

                    {hasSourceMetadata
                      ? "Manual Reference"
                      : "Reference Material"}

                  </div>
                )}

                {/* SOURCE TITLE */}

                <h4 className="break-words text-sm font-semibold leading-relaxed text-cream">
                  {displayTitle}
                </h4>

                {/* PAGE NUMBER */}

                {source.page !== undefined && (
                  <div className="mt-2 flex items-center gap-2 text-xs text-muted">

                    <BookOpen size={14} />

                    Page {source.page}

                  </div>
                )}

                {/* SOURCE URL */}

                {referenceUrl && (
                  <a
                    href={referenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex max-w-full items-center gap-2 rounded-lg border border-khaki/15 px-3 py-2 text-xs text-khaki transition-colors hover:bg-military"
                  >

                    <ExternalLink
                      size={14}
                      className="shrink-0"
                    />

                    Open Original Reference

                  </a>
                )}

                {source.url && !referenceUrl && (
                  <p className="mt-2 text-xs text-muted break-all">
                    {source.url}
                  </p>
                )}

              </div>

            </div>

            {/* LIBRARY SOURCE INFORMATION */}

            {librarySource && (
              <div className="mt-4 space-y-3 border-t border-khaki/10 pt-4">

                <div className="flex items-start gap-2">

                  <Clock3
                    size={15}
                    className="mt-0.5 shrink-0 text-muted"
                  />

                  <div>

                    <p className="text-[11px] text-muted">
                      Source Version
                    </p>

                    <p className="mt-1 text-xs text-cream">
                      {formatSourceDate(
                        librarySource.updatedAt
                      )}
                    </p>

                  </div>

                </div>

                <div className="flex items-start gap-2 text-xs leading-relaxed text-[#A7C799]">

                  <ShieldCheck
                    size={15}
                    className="mt-0.5 shrink-0"
                  />

                  Active and verified when
                  resolved by the backend.

                </div>

                {librarySource.isTruncated && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-400/15 bg-amber-400/5 p-3 text-[11px] leading-relaxed text-amber-200">

                    <AlertTriangle
                      size={15}
                      className="shrink-0"
                    />

                    Only the first 12,000
                    characters were supplied
                    to Mithra AI.

                  </div>
                )}

              </div>
            )}

            {/* MANUAL REFERENCE WARNING */}

            {!isLibrarySource &&
              hasSourceMetadata && (
                <div className="mt-4 flex items-start gap-2 border-t border-khaki/10 pt-3 text-[11px] leading-relaxed text-muted">

                  <AlertTriangle
                    size={14}
                    className="shrink-0 text-khaki"
                  />

                  This manually supplied
                  reference requires separate
                  authenticity and factual review.

                </div>
              )}

          </article>
        );
      })}

      {/* VERIFICATION NOTICE */}

      <div className="flex items-start gap-3 rounded-xl border border-khaki/10 bg-military/30 p-4">

        <ShieldCheck
          size={20}
          className="shrink-0 text-khaki"
        />

        <div>

          <p className="text-xs font-semibold text-khaki">
            Mandatory Content Verification
          </p>

          <p className="mt-2 text-xs leading-relaxed text-muted">
            Verified references do not guarantee
            the factual accuracy of AI-generated
            content. Review every lesson, fact,
            question and source citation before
            publishing.
          </p>

        </div>

      </div>

    </div>
  );
}

// ========================================
// MAIN AI CONTENT PREVIEW
// ========================================

export default function AIContentPreview({
  lesson,
}: {
  lesson: GeneratedLesson;
}) {
  const [tab, setTab] =
    useState<Tab>("lesson");

  const letters = ["A", "B", "C", "D"];

  const libraryCount =
    lesson.referenceSummary?.librarySources ??
    lesson.resolvedSources?.length ??
    0;

  const listContent =
    tab === "notes"
      ? lesson.shortNotes
      : tab === "points"
        ? lesson.keyPoints
        : tab === "facts"
          ? lesson.importantFacts
          : [];

  return (
    <section className="review-panel">

      {/* ==================================
          PREVIEW HEADER
      ================================== */}

      <div>

        <p className="review-eyebrow">
          AI Generated Draft
        </p>

        <h2 className="font-malayalam text-xl font-bold mt-3">
          {lesson.topicTitle}
        </h2>

        <p className="text-xs text-muted mt-3">
          {lesson.metadata.model}
          {" · "}
          {lesson.modelQuestions.length}
          {" model questions"}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">

          <span className="inline-flex items-center gap-1.5 rounded-md border border-khaki/15 bg-olive px-2.5 py-1.5 text-[10px] font-medium text-khaki">

            <FileText size={13} />

            Draft

          </span>

          <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/15 bg-amber-400/5 px-2.5 py-1.5 text-[10px] font-medium text-amber-200">

            <Clock3 size={13} />

            Pending Verification

          </span>

          {libraryCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#A7C799]/15 bg-[#A7C799]/5 px-2.5 py-1.5 text-[10px] font-medium text-[#A7C799]">

              <ShieldCheck size={13} />

              {libraryCount} Verified{" "}
              {libraryCount === 1
                ? "Source"
                : "Sources"}

            </span>
          )}

        </div>

      </div>

      {/* ==================================
          VERIFICATION WARNING
      ================================== */}

      <div className="review-warning-banner">

        <AlertTriangle size={18} />

        AI-generated content requires
        manual factual verification.

      </div>

      {/* ==================================
          AI REVIEW WARNINGS
      ================================== */}

      {lesson.reviewWarnings.length > 0 && (
        <div className="mithra-warning-list">

          <h3 className="text-sm font-semibold">
            Review Warnings
          </h3>

          {lesson.reviewWarnings.map(
            (warning, index) => (
              <p key={index}>
                • {warning}
              </p>
            )
          )}

        </div>
      )}

      {/* ==================================
          PREVIEW NAVIGATION
      ================================== */}

      <div className="review-preview-tabs">

        {tabs.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={tab === item.id}
              onClick={() => setTab(item.id)}
              className={
                "review-preview-tab " +
                (
                  tab === item.id
                    ? "review-preview-tab-active"
                    : ""
                )
              }
            >

              <Icon size={15} />

              {item.label}

              {item.id === "sources" && (
                <span className="rounded bg-khaki/10 px-1.5 py-0.5 text-[10px]">
                  {lesson.sources.length}
                </span>
              )}

            </button>
          );
        })}

      </div>

      {/* ==================================
          PREVIEW CONTENT
      ================================== */}

      <div className="mithra-preview-content">

        {/* LESSON */}

        {tab === "lesson" && (
          <Markdown content={lesson.content} />
        )}

        {/* NOTES / KEY POINTS / FACTS */}

        {["notes", "points", "facts"].includes(
          tab
        ) && (
          <div className="space-y-3">

            {listContent.length === 0 && (
              <p className="py-8 text-center text-sm text-muted">
                No content available in this section.
              </p>
            )}

            {listContent.map((item, index) => (
              <div
                key={index}
                className="review-content-item"
              >

                <span className="review-content-number">
                  {index + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <Markdown content={item} />
                </div>

              </div>
            ))}

          </div>
        )}

        {/* ==================================
            MODEL QUESTIONS
        ================================== */}

        {tab === "questions" && (
          <div className="space-y-4">

            <div className="flex items-start gap-2 rounded-xl border border-khaki/10 bg-olive p-3 text-xs leading-relaxed text-muted">

              <ClipboardList
                size={16}
                className="shrink-0 text-khaki"
              />

              These are AI-generated practice
              questions, not official PSC
              previous-year questions.

            </div>

            {lesson.modelQuestions.length === 0 && (
              <p className="py-8 text-center text-sm text-muted">
                No model questions generated.
              </p>
            )}

            {lesson.modelQuestions.map(
              (question, index) => (
                <article
                  key={index}
                  className="mithra-question-card"
                >

                  <p className="review-eyebrow">
                    Question {index + 1}
                  </p>

                  <h3 className="font-malayalam text-sm font-semibold leading-loose">
                    {question.question}
                  </h3>

                  {/* ANSWER OPTIONS */}

                  {question.options.map(
                    (option, optionIndex) => {
                      const correct =
                        optionIndex ===
                        question.correctAnswer;

                      return (
                        <div
                          key={optionIndex}
                          className={
                            "mithra-option " +
                            (
                              correct
                                ? "mithra-option-correct"
                                : ""
                            )
                          }
                        >

                          <span>
                            {letters[optionIndex]}.
                          </span>

                          <span className="flex-1 font-malayalam">
                            {option}
                          </span>

                          {correct && (
                            <CheckCircle2
                              size={17}
                              className="shrink-0"
                            />
                          )}

                        </div>
                      );
                    }
                  )}

                  {/* EXPLANATION */}

                  <div className="mithra-explanation">

                    <p className="text-xs text-khaki mb-2">
                      Explanation
                    </p>

                    <Markdown
                      content={
                        question.explanation
                      }
                    />

                    {/* QUESTION SOURCE REFERENCES */}

                    <div className="mt-4 flex flex-wrap items-center gap-2">

                      <span className="text-xs text-muted">
                        Sources:
                      </span>

                      {question.sourceIds.map(
                        (sourceId) => (
                          <button
                            key={sourceId}
                            type="button"
                            title="View reference materials"
                            onClick={() =>
                              setTab("sources")
                            }
                            className="rounded-md border border-khaki/15 bg-military px-2.5 py-1 text-[11px] font-semibold text-khaki transition-colors hover:border-khaki/50"
                          >
                            {sourceId}
                          </button>
                        )
                      )}

                    </div>

                  </div>

                </article>
              )
            )}

          </div>
        )}

        {/* ==================================
            SOURCE REFERENCES
        ================================== */}

        {tab === "sources" && (
          <SourceReferences lesson={lesson} />
        )}

      </div>

      {/* ==================================
          GENERATION METADATA
      ================================== */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-khaki/10 pt-4">

        <div className="flex items-center gap-2 text-xs text-muted">

          <Database
            size={14}
            className="text-khaki"
          />

          Tokens used:{" "}

          <span className="font-medium text-cream">
            {lesson.metadata.totalTokens
              ?.toLocaleString() ??
              "Unavailable"}
          </span>

        </div>

        <div className="flex items-center gap-2 text-[11px] text-muted">

          <Clock3 size={14} />

          {formatSourceDate(
            lesson.metadata.generatedAt
          )}

        </div>

      </div>

    </section>
  );
}
