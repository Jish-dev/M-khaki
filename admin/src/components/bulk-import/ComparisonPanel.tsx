
import {
  Database,
  FileJson,
  Plus,
  Minus,
  FileText,
  CheckCircle2,
} from "lucide-react";

import type {
  DiffSegment,
  ComparisonTab,
} from "../../types/importComparison";

interface Props {
  side: "existing" | "incoming";

  tab: ComparisonTab;

  segments: DiffSegment[];

  changeCount: number;

  showChangesOnly: boolean;

  sourceType: string;
}

const sourceTypeLabels: Record<
  string,
  string
> = {
  manual: "Manual Content",
  "ai-generated": "AI Generated",
  official: "Official Source",
  reference: "Reference Material",
};

export default function ComparisonPanel({
  side,
  tab,
  segments,
  changeCount,
  showChangesOnly,
  sourceType,
}: Props) {
  const isExisting =
    side === "existing";

  const HeaderIcon =
    isExisting
      ? Database
      : FileJson;

  const ChangeIcon =
    isExisting
      ? Minus
      : Plus;

  const changeColor =
    isExisting
      ? "text-red-300"
      : "text-[#A7C799]";

  const changeBackground =
    isExisting
      ? "border-red-400/15 bg-red-400/5"
      : "border-[#A7C799]/15 bg-[#A7C799]/5";

  const isLesson =
    tab === "lesson";

  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-khaki/10 bg-panel">

      {/* ==================================
          PANEL HEADER
      ================================== */}

      <header className="border-b border-khaki/10 p-4 sm:p-5">

        <div className="flex items-center gap-3">

          <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-khaki/10 bg-military text-khaki">

            <HeaderIcon size={20} />

          </div>

          <div className="min-w-0 flex-1">

            <h3 className="font-heading text-2xl font-bold">

              {isExisting
                ? "Existing Content"
                : "Incoming Content"}

            </h3>

            <p className="mt-0.5 text-[11px] text-muted">

              {isExisting
                ? "Current database draft"
                : "Uploaded JSON file"}

            </p>

          </div>

          <div
            className={
              "inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold " +
              changeColor +
              " " +
              changeBackground
            }
          >

            <ChangeIcon size={13} />

            {changeCount}

          </div>

        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">

          <span className="rounded-md border border-khaki/10 bg-olive px-2.5 py-1.5 text-[10px] text-muted">

            {sourceTypeLabels[sourceType] ??
              sourceType}

          </span>

          <span className="rounded-md border border-khaki/10 bg-olive px-2.5 py-1.5 text-[10px] text-khaki">

            {isExisting
              ? "Current Version"
              : "New Version"}

          </span>

        </div>

      </header>

      {/* ==================================
          CONTENT AREA
      ================================== */}

      <div
        tabIndex={0}
        aria-label={
          isExisting
            ? "Existing lesson content"
            : "Incoming lesson content"
        }
        className="min-h-72 max-h-[420px] overflow-y-auto bg-olive/40 p-4 outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-khaki/40 sm:p-5"
      >

        {segments.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center text-center">

            {showChangesOnly ? (
              <CheckCircle2
                size={32}
                className="text-[#A7C799]"
              />
            ) : (
              <FileText
                size={32}
                className="text-muted"
              />
            )}

            <h4 className="mt-4 font-heading text-2xl font-bold">

              {showChangesOnly
                ? "No Changes"
                : "No Content"}

            </h4>

            <p className="mt-2 max-w-52 text-xs leading-relaxed text-muted">

              {showChangesOnly
                ? "No changes on this side of the comparison."
                : "This section does not contain any content."}

            </p>

          </div>
        ) : (
          <div
            className={
              isLesson
                ? "space-y-1"
                : "space-y-3"
            }
          >

            {segments.map(
              (segment, index) => {
                const added =
                  segment.type === "added";

                const removed =
                  segment.type === "removed";

                const changed =
                  added || removed;

                const style =
                  added
                    ? "border-l-[#A7C799] bg-[#A7C799]/8 text-[#C3DDB7]"
                    : removed
                      ? "border-l-red-400 bg-red-400/8 text-red-200"
                      : "border-l-transparent text-cream/85";

                return (
                  <div
                    key={index}
                    className={
                      "relative min-w-0 rounded-r-lg border-l-2 px-3 py-2 " +
                      style
                    }
                  >

                    {changed && (
                      <div
                        className={
                          "mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider " +
                          (
                            added
                              ? "text-[#A7C799]"
                              : "text-red-300"
                          )
                        }
                      >

                        {added ? (
                          <Plus size={12} />
                        ) : (
                          <Minus size={12} />
                        )}

                        {added
                          ? "Added"
                          : "Removed"}

                        {segment.count > 1 &&
                          ` · ${segment.count}`}

                      </div>
                    )}

                    <div
                      className={
                        "whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-sm leading-loose " +
                        (
                          tab === "sources"
                            ? "font-body"
                            : "font-malayalam"
                        )
                      }
                    >

                      {segment.value}

                    </div>

                  </div>
                );
              }
            )}

          </div>
        )}

      </div>

      {/* ==================================
          PANEL FOOTER
      ================================== */}

      <footer className="flex items-center justify-between gap-3 border-t border-khaki/10 px-4 py-3">

        <span className="text-[10px] uppercase tracking-wider text-muted">

          {showChangesOnly
            ? "Changes only"
            : "Full comparison"}

        </span>

        <span
          className={
            "text-[11px] font-medium " +
            changeColor
          }
        >

          {changeCount}{" "}

          {isExisting
            ? "removed"
            : "added"}

          {" "}

          {isLesson
            ? "lines"
            : "items"}

        </span>

      </footer>

    </section>
  );
}
