import {
  Plus,
  Trash2,
  BookOpen,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";

import type {
  LessonSource,
  SourceType,
} from "../../types/topic";

interface SourceEditorProps {
  sources: LessonSource[];
  sourceType: SourceType;
  disabled: boolean;

  onSourcesChange: (
    sources: LessonSource[]
  ) => void;

  onSourceTypeChange: (
    type: SourceType
  ) => void;
}

function getSafeUrl(
  value?: string
): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(
      url.protocol
    )
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export default function SourceEditor({
  sources,
  sourceType,
  disabled,
  onSourcesChange,
  onSourceTypeChange,
}: SourceEditorProps) {
  const addSource = () => {
    onSourcesChange([
      ...sources,
      {
        title: "",
        url: "",
      },
    ]);
  };

  const updateSource = <
    K extends keyof LessonSource
  >(
    index: number,
    key: K,
    value: LessonSource[K]
  ) => {
    onSourcesChange(
      sources.map(
        (source, position) =>
          position === index
            ? {
                ...source,
                [key]: value,
              }
            : source
      )
    );
  };

  const removeSource = (
    index: number
  ) => {
    if (
      sources[index].title.trim() &&
      !window.confirm(
        "Remove this source reference?"
      )
    ) {
      return;
    }

    onSourcesChange(
      sources.filter(
        (_, position) =>
          position !== index
      )
    );
  };

  return (
    <section className="admin-panel p-4 md:p-6 space-y-5">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="font-heading text-3xl font-bold">
            Source References
          </h2>

          <p className="text-xs text-muted mt-2">
            Record the origin of lesson information.
          </p>

        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={addSource}
          className="admin-primary-button"
        >

          <Plus size={17} />

          Add Source

        </button>

      </div>

      {/* SOURCE TYPE */}

      <div className="p-4 bg-olive border border-military rounded-xl">

        <label
          htmlFor="lesson-source-type"
          className="block text-sm font-medium mb-3"
        >
          Content Source Type
        </label>

        <select
          id="lesson-source-type"
          disabled={disabled}
          value={sourceType}
          onChange={(event) =>
            onSourceTypeChange(
              event.target.value as SourceType
            )
          }
          className="admin-input admin-filter-input"
        >

          <option value="manual">
            Manually Written
          </option>

          <option value="ai-generated">
            AI Generated
          </option>

          <option value="official">
            Official Material
          </option>

          <option value="reference">
            Reference Material
          </option>

        </select>

      </div>

      {/* REVIEW NOTICE */}

      <div className="flex items-start gap-3 p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">

        <ShieldAlert
          size={20}
          className="text-amber-300 shrink-0"
        />

        <div>

          <p className="text-sm font-medium text-amber-300">
            Content verification required
          </p>

          <p className="text-xs text-muted mt-2 leading-relaxed">
            Add reliable source references before
            submitting the lesson for verification.
            Selecting a source type does not
            automatically verify the content.
          </p>

        </div>

      </div>

      {/* EMPTY STATE */}

      {sources.length === 0 && (
        <div className="py-12 text-center border border-dashed border-military rounded-xl">

          <BookOpen
            size={36}
            className="text-khaki mx-auto"
          />

          <p className="text-sm text-muted mt-4">
            No source references added.
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={addSource}
            className="admin-primary-button mt-4"
          >

            <Plus size={16} />

            Add First Source

          </button>

        </div>
      )}

      {/* SOURCE CARDS */}

      {sources.map((source, index) => {
        const safeUrl =
          getSafeUrl(source.url);

        return (
          <div
            key={index}
            className="bg-olive border border-military rounded-xl p-4 md:p-5 space-y-4"
          >

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-2 text-khaki">

                <BookOpen size={18} />

                <p className="text-sm font-semibold">

                  Reference{" "}

                  {String(index + 1)
                    .padStart(2, "0")}

                </p>

              </div>

              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  removeSource(index)
                }
                aria-label="Remove source"
                className="lesson-toolbar-button text-red-400"
              >

                <Trash2 size={17} />

              </button>

            </div>

            {/* SOURCE TITLE */}

            <div>

              <label
                htmlFor={`source-title-${index}`}
                className="block text-xs text-muted mb-2"
              >
                Source Title *
              </label>

              <input
                id={`source-title-${index}`}
                value={source.title}
                disabled={disabled}
                onChange={(event) =>
                  updateSource(
                    index,
                    "title",
                    event.target.value
                  )
                }
                placeholder="Book or document title"
                className="admin-input"
              />

            </div>

            {/* URL */}

            <div>

              <label
                htmlFor={`source-url-${index}`}
                className="block text-xs text-muted mb-2"
              >
                Website URL (Optional)
              </label>

              <div className="flex items-center gap-2">

                <input
                  id={`source-url-${index}`}
                  type="url"
                  value={source.url || ""}
                  disabled={disabled}
                  onChange={(event) =>
                    updateSource(
                      index,
                      "url",
                      event.target.value
                    )
                  }
                  placeholder="https://..."
                  className="admin-input min-w-0 flex-1"
                />

                {safeUrl && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open source"
                    aria-label="Open source"
                    className="lesson-toolbar-button shrink-0"
                  >

                    <ExternalLink size={17} />

                  </a>
                )}

              </div>

            </div>

            {/* PAGE NUMBER */}

            <div className="max-w-xs">

              <label
                htmlFor={`source-page-${index}`}
                className="block text-xs text-muted mb-2"
              >
                Page Number (Optional)
              </label>

              <input
                id={`source-page-${index}`}
                type="number"
                min={1}
                step={1}
                value={source.page ?? ""}
                disabled={disabled}
                onChange={(event) => {
                  const value =
                    event.target.value;

                  updateSource(
                    index,
                    "page",
                    value === ""
                      ? undefined
                      : Number(value)
                  );
                }}
                placeholder="Page number"
                className="admin-input"
              />

            </div>

          </div>
        );
      })}

    </section>
  );
}