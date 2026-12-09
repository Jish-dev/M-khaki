
import {
  useEffect,
  useState,
  useRef,
} from "react";

import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  LibraryBig,
  LoaderCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

import {
  getSources,
  getSourceById,
  getSourceSubjects,
} from "../../services/sourceService";

import { getApiError } from "../../services/api";

import {
  DEFAULT_SOURCE_FILTERS,
  SOURCE_TYPE_LABELS,
  type LibrarySource,
  type SourceDetails,
  type SourceSubject,
} from "../../types/source";

interface Props {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  maxSelection: number;
  disabled?: boolean;
}

const inputClass =
  "min-h-11 w-full rounded-xl border " +
  "border-[#C3B091]/15 bg-[#161B15] " +
  "px-3 py-2 text-sm text-[#F5F1E7] " +
  "outline-none focus:border-[#C3B091]";

const buttonClass =
  "inline-flex items-center justify-center " +
  "gap-2 rounded-lg border border-[#C3B091]/15 " +
  "px-3 py-2 text-xs text-[#C3B091] " +
  "hover:bg-[#35402D] disabled:opacity-40 " +
  "disabled:cursor-not-allowed";

export default function VerifiedSourcePicker({
  selectedIds,
  onChange,
  maxSelection,
  disabled = false,
}: Props) {
  const [sources, setSources] =
    useState<LibrarySource[]>([]);

  const [subjects, setSubjects] =
    useState<SourceSubject[]>([]);

  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [preview, setPreview] =
    useState<SourceDetails | null>(null);

  const [previewLoading, setPreviewLoading] =
    useState(false);

  const [previewError, setPreviewError] =
    useState("");

  const [selectedDetails, setSelectedDetails] =
    useState<LibrarySource[]>([]);

  const previewController =
    useRef<AbortController | null>(null);

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const selectedKey = selectedIds.join(",");

  // =====================================
  // SEARCH DEBOUNCE
  // =====================================

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [query]);

  // =====================================
  // LOAD SUBJECTS
  // =====================================

  useEffect(() => {
    const controller = new AbortController();

    getSourceSubjects(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setSubjects(
            data.filter((item) => item.isActive)
          );
        }
      })
      .catch(() => {
        // Source search remains available.
      });

    return () => controller.abort();
  }, []);

  // =====================================
  // LOAD VERIFIED SOURCES
  // =====================================

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError("");

      try {
        const response = await getSources(
          {
            ...DEFAULT_SOURCE_FILTERS,
            search,
            subject,
            status: "active",
            verificationStatus: "verified",
            page,
            limit: 6,
          },
          controller.signal
        );

        if (controller.signal.aborted) return;

        const lastPage = Math.max(
          1,
          response.pagination.totalPages
        );

        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setSources(
          response.data.filter(
            (source) =>
              source.status === "active" &&
              source.verificationStatus ===
                "verified" &&
              (!source.subject ||
                source.subject.isActive)
          )
        );

        setTotal(response.pagination.total);
        setTotalPages(lastPage);
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          getApiError(
            error,
            "Unable to load verified sources."
          )
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => controller.abort();
  }, [search, subject, page, refreshKey]);

  // =====================================
  // SELECTED SOURCE DETAILS
  // =====================================

  useEffect(() => {
    const controller = new AbortController();

    const ids = selectedKey
      .split(",")
      .filter(Boolean);

    if (ids.length === 0) {
      setSelectedDetails([]);
      return;
    }

    Promise.allSettled(
      ids.map((id) =>
        getSourceById(id, controller.signal)
      )
    ).then((results) => {
      if (controller.signal.aborted) return;

      setSelectedDetails(
        results.flatMap((result) =>
          result.status === "fulfilled"
            ? [result.value]
            : []
        )
      );
    });

    return () => controller.abort();
  }, [selectedKey, refreshKey]);

  // =====================================
  // PREVIEW DIALOG
  // =====================================

  useEffect(() => {
    if (preview && !dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, [preview]);

  useEffect(() => {
    return () => {
      previewController.current?.abort();
    };
  }, []);

  function closePreview() {
    dialogRef.current?.close();
    setPreview(null);
  }

  async function openPreview(id: string) {
    previewController.current?.abort();

    const controller = new AbortController();

    previewController.current = controller;

    setPreviewLoading(true);
    setPreviewError("");

    try {
      const source = await getSourceById(
        id,
        controller.signal
      );

      if (controller.signal.aborted) return;

      if (
        source.status !== "active" ||
        source.verificationStatus !== "verified" ||
        (source.subject && !source.subject.isActive)
      ) {
        setPreviewError(
          "This source is no longer eligible."
        );

        setRefreshKey((value) => value + 1);
        return;
      }

      setPreview(source);
    } catch (error) {
      if (controller.signal.aborted) return;

      setPreviewError(
        getApiError(
          error,
          "Unable to preview reference."
        )
      );
    } finally {
      if (!controller.signal.aborted) {
        setPreviewLoading(false);
      }
    }
  }

  // =====================================
  // SOURCE SELECTION
  // =====================================

  function toggleSource(id: string) {
    if (disabled) return;

    if (selectedIds.includes(id)) {
      onChange(
        selectedIds.filter((item) => item !== id)
      );

      return;
    }

    if (selectedIds.length >= maxSelection) {
      return;
    }

    onChange([...selectedIds, id]);
  }

  return (
    <section className="min-w-0 space-y-5 rounded-2xl border border-[#C3B091]/15 bg-[#20271E] p-4 md:p-6 text-[#F5F1E7]">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#35402D] text-[#C3B091]">
            <LibraryBig size={23} />
          </div>

          <div>
            <h2 className="font-heading text-2xl font-bold">
              Verified Source Library
            </h2>

            <p className="text-xs text-[#9CA394]">
              Select trusted reference materials
            </p>
          </div>
        </div>

        <div className="text-right">
          <strong className="font-heading text-3xl font-bold text-[#C3B091]">
            {selectedIds.length}/{maxSelection}
          </strong>

          <p className="text-[11px] text-[#9CA394]">
            Sources selected
          </p>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-3">
        <div className="col-span-full flex h-11 w-full min-w-0 items-center gap-3 rounded-xl border border-[#C3B091]/15 bg-[#161B15] px-3 focus-within:border-[#C3B091]">
          <Search
            size={18}
            className="shrink-0 text-[#9CA394]"
          />

          <input
            className="h-full w-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#9CA394]"
            placeholder="Search references..."
            aria-label="Search verified sources"
            maxLength={100}
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
          />

          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <select
          className={inputClass}
          aria-label="Filter sources by subject"
          value={subject}
          onChange={(event) => {
            setSubject(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Subjects</option>

          {subjects.map((item) => (
            <option key={item._id} value={item._id}>
              {item.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          className={buttonClass}
          onClick={() =>
            setRefreshKey((value) => value + 1)
          }
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* SELECTED REFERENCES */}

      {selectedIds.length > 0 && (
        <div className="space-y-3 rounded-xl border border-[#C3B091]/10 bg-[#161B15] p-4">
          <h3 className="font-heading text-xl font-bold">
            Selected References
          </h3>

          <div className="flex flex-wrap gap-2">
            {selectedIds.map((id) => {
              const source = selectedDetails.find(
                (item) => item._id === id
              );

              return (
                <div
                  key={id}
                  className="flex max-w-full items-center gap-2 rounded-lg bg-[#35402D] px-3 py-2 text-xs text-[#C3B091]"
                >
                  <BookOpen
                    size={14}
                    className="shrink-0"
                  />

                  <span className="break-all">
                    {source?.title || id}
                  </span>

                  <button
                    type="button"
                    disabled={disabled}
                    aria-label="Remove selected reference"
                    onClick={() => toggleSource(id)}
                  >
                    <X size={15} />
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={disabled}
            className="text-xs text-[#C3B091] hover:underline disabled:opacity-40"
            onClick={() => onChange([])}
          >
            Clear selection
          </button>
        </div>
      )}

      {/* ERRORS */}

      {(error || previewError) && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300"
        >
          <AlertTriangle
            size={17}
            className="shrink-0"
          />

          {error || previewError}
        </div>
      )}

      {/* SOURCE LIST */}

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-12 text-[#9CA394]">
          <LoaderCircle
            size={20}
            className="animate-spin"
          />
          Loading verified references...
        </div>
      ) : error ? (
        <button
          type="button"
          className={buttonClass}
          onClick={() =>
            setRefreshKey((value) => value + 1)
          }
        >
          Try Again
        </button>
      ) : sources.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <LibraryBig
            size={36}
            className="text-[#9CA394]"
          />

          <h3 className="font-heading text-2xl font-bold">
            No Verified Sources
          </h3>

          <p className="max-w-sm text-xs leading-relaxed text-[#9CA394]">
            Add and verify reference materials in
            Source Library, or adjust your filters.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {sources.map((source) => {
            const selected = selectedIds.includes(
              source._id
            );

            const selectionDisabled =
              disabled ||
              (!selected &&
                selectedIds.length >= maxSelection);

            return (
              <article
                key={source._id}
                className={`flex min-w-0 items-start gap-3 rounded-xl border p-4 transition-colors ${
                  selected
                    ? "border-[#C3B091]/70 bg-[#35402D]/50"
                    : "border-[#C3B091]/10 bg-[#161B15]"
                }`}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  aria-label={`Select ${source.title}`}
                  disabled={selectionDisabled}
                  onClick={() =>
                    toggleSource(source._id)
                  }
                  className={`mt-1 grid size-6 shrink-0 place-items-center rounded-md border disabled:opacity-40 ${
                    selected
                      ? "border-[#C3B091] bg-[#C3B091] text-[#161B15]"
                      : "border-[#C3B091]/30"
                  }`}
                >
                  {selected && <Check size={15} />}
                </button>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#A7C799]">
                    <ShieldCheck size={13} />
                    Verified
                  </div>

                  <h3 className="break-words font-heading text-xl font-bold">
                    {source.title}
                  </h3>

                  {source.titleMl && (
                    <p className="font-malayalam text-xs leading-relaxed text-[#C3B091]">
                      {source.titleMl}
                    </p>
                  )}

                  <p className="text-[11px] text-[#9CA394]">
                    {source.subject?.name || "General"}
                    {" · "}
                    {SOURCE_TYPE_LABELS[source.sourceType]}
                  </p>

                  {source.author && (
                    <p className="text-xs text-[#9CA394]">
                      {source.author}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={previewLoading}
                    className={buttonClass}
                    onClick={() =>
                      void openPreview(source._id)
                    }
                  >
                    <Eye size={15} />
                    Preview
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* PAGINATION */}

      {!loading && !error && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9CA394]">
          <span>{total} matching references</span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className={buttonClass}
              disabled={page <= 1}
              aria-label="Previous page"
              onClick={() =>
                setPage((value) => value - 1)
              }
            >
              <ChevronLeft size={17} />
            </button>

            <span>
              {page} / {totalPages}
            </span>

            <button
              type="button"
              className={buttonClass}
              disabled={page >= totalPages}
              aria-label="Next page"
              onClick={() =>
                setPage((value) => value + 1)
              }
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}

      {/* SECURITY NOTICE */}

      <div className="flex items-start gap-3 rounded-xl border border-[#C3B091]/10 bg-[#35402D]/50 p-4">
        <ShieldCheck
          size={20}
          className="shrink-0 text-[#C3B091]"
        />

        <p className="text-xs leading-relaxed text-[#BFC7B7]">
          Selected sources are revalidated by the
          backend before generation. Verified
          references do not replace mandatory
          lesson verification.
        </p>
      </div>

      {/* PREVIEW MODAL */}

      {preview && (
        <dialog
          ref={dialogRef}
          aria-labelledby="ai-source-preview-title"
          className="fixed inset-0 m-auto max-h-[92dvh] w-[calc(100%-24px)] max-w-3xl overflow-hidden rounded-2xl border border-[#C3B091]/20 bg-[#20271E] p-0 text-[#F5F1E7] backdrop:bg-black/70 open:flex open:flex-col"
          onCancel={(event) => {
            event.preventDefault();
            closePreview();
          }}
        >
          <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#C3B091]/10 p-5">
            <div>
              <h2
                id="ai-source-preview-title"
                className="font-heading text-3xl font-bold"
              >
                Reference Preview
              </h2>

              <p className="text-xs text-[#9CA394]">
                Mithra AI Intelligence
              </p>
            </div>

            <button
              type="button"
              aria-label="Close preview"
              className={buttonClass}
              onClick={closePreview}
            >
              <X size={20} />
            </button>
          </header>

          <div className="min-h-0 space-y-5 overflow-y-auto p-5">
            <div>
              <h3 className="font-heading text-2xl font-bold">
                {preview.title}
              </h3>

              <p className="mt-2 font-malayalam text-sm text-[#C3B091]">
                {preview.titleMl}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#161B15] p-4 text-xs">
              <div>
                <p className="text-[#9CA394]">
                  Author
                </p>
                <p className="mt-1">
                  {preview.author || "Not specified"}
                </p>
              </div>

              <div>
                <p className="text-[#9CA394]">
                  Publisher
                </p>
                <p className="mt-1">
                  {preview.publisher || "Not specified"}
                </p>
              </div>

              <div>
                <p className="text-[#9CA394]">
                  Subject
                </p>
                <p className="mt-1">
                  {preview.subject?.name || "General"}
                </p>
              </div>

              <div>
                <p className="text-[#9CA394]">
                  Page range
                </p>
                <p className="mt-1">
                  {preview.pageFrom
                    ? `${preview.pageFrom}${
                        preview.pageTo
                          ? `–${preview.pageTo}`
                          : ""
                      }`
                    : "Not specified"}
                </p>
              </div>
            </div>

            <h3 className="font-heading text-xl font-bold text-[#C3B091]">
              Reference Excerpt
            </h3>

            <div className="min-h-[240px] w-full shrink-0 whitespace-pre-wrap break-words rounded-xl border border-[#C3B091]/10 bg-[#161B15] p-5 font-malayalam text-sm leading-[2]">
              {preview.excerpt}
            </div>

            <p className="text-xs text-[#9CA394]">
              {preview.excerpt.length.toLocaleString()}
              {" characters"}
            </p>

            {preview.excerpt.length > 12000 && (
              <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-xs text-amber-200">
                Only the first 12,000 characters
                will be supplied to Mithra AI.
              </div>
            )}
          </div>

          <footer className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-[#C3B091]/10 p-4">
            <button
              type="button"
              className={buttonClass}
              onClick={closePreview}
            >
              Close
            </button>

            <button
              type="button"
              disabled={
                disabled ||
                (!selectedIds.includes(preview._id) &&
                  selectedIds.length >= maxSelection)
              }
              onClick={() => {
                toggleSource(preview._id);
                closePreview();
              }}
              className="rounded-lg bg-[#C3B091] px-5 py-3 text-xs font-bold text-[#161B15] disabled:opacity-40"
            >
              {selectedIds.includes(preview._id)
                ? "Remove Source"
                : "Select Source"}
            </button>
          </footer>
        </dialog>
      )}
    </section>
  );
}
