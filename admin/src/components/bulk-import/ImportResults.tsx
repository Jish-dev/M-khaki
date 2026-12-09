
import { useState } from "react";

import { Link } from "react-router-dom";

import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Download,
  Plus,
  ShieldCheck,
  ArrowRight,
  MinusCircle,
  FileText,
} from "lucide-react";

import type {
  ImportResultData,
  ImportResultStatus,
} from "../../types/bulkImport";

interface Props {
  result: ImportResultData;
  onDownload: () => void;
  onNewImport: () => void;
}

const resultStyles = {
  imported: {
    icon: CheckCircle2,
    label: "Imported",
    color: "text-[#A7C799]",
    background:
      "border-[#A7C799]/20 bg-[#A7C799]/5",
  },

  skipped: {
    icon: MinusCircle,
    label: "Skipped",
    color: "text-amber-200",
    background:
      "border-amber-400/20 bg-amber-400/5",
  },

  failed: {
    icon: XCircle,
    label: "Failed",
    color: "text-red-300",
    background:
      "border-red-400/20 bg-red-400/5",
  },
};

export default function ImportResults({
  result,
  onDownload,
  onNewImport,
}: Props) {
  const [filter, setFilter] =
    useState<"all" | ImportResultStatus>("all");

  const rows = result.rows.filter(
    (row) =>
      filter === "all" ||
      row.status === filter
  );

  const hasFailures =
    result.summary.failed > 0;

  const hasImported =
    result.summary.imported > 0;

  const stats = [
    {
      label: "Total Lessons",
      value: result.summary.total,
      color: "text-cream",
    },
    {
      label: "Imported",
      value: result.summary.imported,
      color: "text-[#A7C799]",
    },
    {
      label: "Skipped",
      value: result.summary.skipped,
      color: "text-amber-200",
    },
    {
      label: "Failed",
      value: result.summary.failed,
      color: "text-red-300",
    },
  ];

  return (
    <div className="min-w-0 space-y-6">

      {/* RESULT HEADER */}

      <section className="rounded-2xl border border-khaki/10 bg-panel p-6 sm:p-8">

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

          <div className="grid size-20 shrink-0 place-items-center rounded-2xl border border-khaki/15 bg-military">

            {hasFailures ? (
              <AlertTriangle
                size={36}
                className="text-amber-200"
              />
            ) : hasImported ? (
              <CheckCircle2
                size={36}
                className="text-[#A7C799]"
              />
            ) : (
              <MinusCircle
                size={36}
                className="text-khaki"
              />
            )}

          </div>

          <div className="min-w-0 flex-1">

            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-khaki">
              Import Report
            </p>

            <h2 className="mt-2 font-heading text-4xl font-bold">

              {hasFailures
                ? "Import Completed with Issues"
                : hasImported
                  ? "Import Completed"
                  : "No Lessons Imported"}

            </h2>

            <p className="mt-2 text-sm leading-relaxed text-muted">
              {result.summary.imported} lessons imported,
              {" "}
              {result.summary.skipped} skipped and
              {" "}
              {result.summary.failed} failed.
            </p>

          </div>

        </div>

        <div className="mt-6 flex flex-wrap gap-3">

          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-khaki/20 px-4 py-3 text-xs font-semibold text-khaki hover:bg-military"
          >
            <Download size={17} />
            Download Report
          </button>

          <button
            type="button"
            onClick={onNewImport}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-khaki px-4 py-3 text-xs font-semibold text-olive hover:brightness-110"
          >
            <Plus size={17} />
            New Import
          </button>

        </div>

      </section>

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-khaki/10 bg-panel p-5"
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

      {/* VERIFICATION NOTICE */}

      {hasImported && (
        <section className="flex flex-col gap-4 rounded-2xl border border-khaki/15 bg-military/30 p-5 sm:flex-row sm:items-center">

          <ShieldCheck
            size={28}
            className="shrink-0 text-khaki"
          />

          <div className="flex-1">

            <h3 className="font-heading text-2xl font-bold">
              Verification Required
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-muted">
              Imported lessons are drafts.
              Review and verify the content before
              publishing it to the Knowledge Base.
            </p>

          </div>

          <Link
            to="/verification"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-khaki px-4 py-3 text-xs font-semibold text-olive hover:brightness-110"
          >
            Content Verification
            <ArrowRight size={16} />
          </Link>

        </section>
      )}

      {/* RESULT DETAILS */}

      <section className="rounded-2xl border border-khaki/10 bg-panel p-4 sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>

            <h2 className="font-heading text-2xl font-bold">
              Detailed Import Results
            </h2>

            <p className="mt-1 text-xs text-muted">
              Individual lesson processing status
            </p>

          </div>

          <select
            value={filter}
            aria-label="Filter import results"
            onChange={(event) =>
              setFilter(
                event.target.value as
                  "all" | ImportResultStatus
              )
            }
            className="rounded-xl border border-khaki/15 bg-olive px-4 py-3 text-xs outline-none focus:border-khaki"
          >
            <option value="all">
              All Results
            </option>

            <option value="imported">
              Imported
            </option>

            <option value="skipped">
              Skipped
            </option>

            <option value="failed">
              Failed
            </option>
          </select>

        </div>

        <div className="mt-5 space-y-3">

          {rows.map((row) => {
            const style =
              resultStyles[row.status];

            const Icon = style.icon;

            return (
              <article
                key={row.row}
                className="flex flex-wrap items-start gap-3 rounded-xl border border-khaki/10 bg-olive p-4"
              >

                <div
                  className={
                    "grid size-10 shrink-0 place-items-center rounded-lg border " +
                    style.background
                  }
                >
                  <Icon
                    size={19}
                    className={style.color}
                  />
                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-2">

                    <span className="text-[10px] text-muted">
                      ROW {row.row}
                    </span>

                    <span
                      className={
                        "text-[11px] font-semibold " +
                        style.color
                      }
                    >
                      {style.label}
                    </span>

                  </div>

                  <h3 className="mt-2 break-all text-sm font-semibold">
                    {row.topicSlug ||
                      "Unmapped lesson"}
                  </h3>

                  <p className="mt-1 text-xs text-muted">
                    {row.subjectSlug}
                  </p>

                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    {row.message}
                  </p>

                  {row.status === "imported" &&
                    row.topicId && (
                      <div className="mt-4 flex flex-wrap gap-2">

                        <Link
                          to={`/topics/${row.topicId}/lesson`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-khaki/15 px-3 py-2 text-[11px] text-khaki hover:bg-military"
                        >
                          <FileText size={14} />
                          Open Lesson
                        </Link>

                        <Link
                          to={`/verification/${row.topicId}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-khaki/15 px-3 py-2 text-[11px] text-khaki hover:bg-military"
                        >
                          <ShieldCheck size={14} />
                          Review Content
                        </Link>

                      </div>
                    )}

                </div>

              </article>
            );
          })}

          {rows.length === 0 && (
            <div className="py-10 text-center">

              <FileText
                size={30}
                className="mx-auto text-muted"
              />

              <h3 className="mt-3 font-heading text-2xl font-bold">
                No Matching Results
              </h3>

            </div>
          )}

        </div>

      </section>

    </div>
  );
}
