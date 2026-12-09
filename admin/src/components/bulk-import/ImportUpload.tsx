
import {
  useRef,
  useState,
} from "react";

import {
  CloudUpload,
  FileJson,
  CheckCircle2,
  LoaderCircle,
  ShieldCheck,
  ArrowRight,
  X,
  AlertTriangle,
} from "lucide-react";

import type {
  ImportFileDetails,
  ImportMode,
} from "../../types/bulkImport";

interface Props {
  file: ImportFileDetails | null;
  mode: ImportMode;

  reading: boolean;
  previewing: boolean;
  disabled: boolean;

  onFileSelect: (file: File) => void;
  onModeChange: (mode: ImportMode) => void;
  onPreview: () => void;
  onRemove: () => void;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  return `${(bytes / 1024).toFixed(1)} KB`;
}

export default function ImportUpload({
  file,
  mode,
  reading,
  previewing,
  disabled,
  onFileSelect,
  onModeChange,
  onPreview,
  onRemove,
}: Props) {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const [dragging, setDragging] =
    useState(false);

  return (
    <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">

      {/* LEFT SIDE */}

      <div className="min-w-0 space-y-5">

        <section className="rounded-2xl border border-khaki/10 bg-panel p-5 sm:p-7">

          <div className="mb-5">
            <h2 className="font-heading text-2xl font-bold">
              Upload Lesson File
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              Select a structured JSON document containing
              lesson content for existing topics.
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            disabled={disabled}
            onChange={(event) => {
              const selected =
                event.target.files?.[0];

              event.target.value = "";

              if (selected) {
                onFileSelect(selected);
              }
            }}
          />

          {/* DROP ZONE */}

          <div
            onDragOver={(event) => {
              event.preventDefault();

              if (!disabled) {
                setDragging(true);
              }
            }}
            onDragLeave={() =>
              setDragging(false)
            }
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);

              if (disabled) return;

              const selected =
                event.dataTransfer.files[0];

              if (selected) {
                onFileSelect(selected);
              }
            }}
            className={
              "flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-10 text-center transition-colors " +
              (
                dragging
                  ? "border-khaki bg-military/50"
                  : "border-khaki/25 bg-olive/60"
              )
            }
          >

            <div className="grid size-20 place-items-center rounded-2xl border border-khaki/15 bg-military text-khaki">

              {reading ? (
                <LoaderCircle
                  size={34}
                  className="animate-spin"
                />
              ) : (
                <CloudUpload size={34} />
              )}

            </div>

            <h3 className="mt-5 font-heading text-3xl font-bold">
              {reading
                ? "Reading File"
                : "Drop your JSON file here"}
            </h3>

            <p className="mt-2 text-sm text-muted">
              or browse files from your device
            </p>

            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                inputRef.current?.click()
              }
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-khaki px-5 py-3 text-sm font-semibold text-olive transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FileJson size={17} />

              Browse JSON File
            </button>

            <p className="mt-5 text-[11px] text-muted">
              JSON format · Maximum 1 MB · 50 lessons
            </p>

          </div>

          {/* SELECTED FILE */}

          {file && (
            <div className="mt-5 flex items-center gap-4 rounded-xl border border-khaki/15 bg-military/30 p-4">

              <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-military text-khaki">
                <FileJson size={24} />
              </div>

              <div className="min-w-0 flex-1">

                <p className="break-all text-sm font-semibold">
                  {file.name}
                </p>

                <p className="mt-1 text-xs text-muted">
                  {formatFileSize(file.size)}
                  {" · "}
                  {file.lessonCount} lessons
                </p>

                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#A7C799]">
                  <CheckCircle2 size={14} />
                  File format accepted
                </div>

              </div>

              <button
                type="button"
                aria-label="Remove selected file"
                disabled={disabled}
                onClick={onRemove}
                className="grid size-9 shrink-0 place-items-center rounded-lg border border-khaki/10 text-muted hover:text-cream disabled:opacity-40"
              >
                <X size={17} />
              </button>

            </div>
          )}

        </section>

        {/* IMPORT PREFERENCES */}

        <section className="rounded-2xl border border-khaki/10 bg-panel p-5 sm:p-7">

          <h2 className="font-heading text-2xl font-bold">
            Import Preferences
          </h2>

          <div className="mt-5 space-y-3">

            {[
              {
                value: "skip" as const,
                title: "Skip existing lessons",
                description:
                  "Import only empty topics. Preserve all existing content.",
              },
              {
                value: "replace" as const,
                title: "Replace existing drafts",
                description:
                  "Allow replacement of selected, unverified draft lessons.",
              },
            ].map((item) => (
              <label
                key={item.value}
                className={
                  "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors " +
                  (
                    mode === item.value
                      ? "border-khaki/40 bg-military/30"
                      : "border-khaki/10 bg-olive/50"
                  )
                }
              >

                <input
                  type="radio"
                  name="import-mode"
                  checked={mode === item.value}
                  disabled={disabled}
                  onChange={() =>
                    onModeChange(item.value)
                  }
                  className="mt-1 size-4 shrink-0 accent-khaki"
                />

                <div>
                  <p className="text-sm font-semibold">
                    {item.title}
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {item.description}
                  </p>
                </div>

              </label>
            ))}

          </div>

          {mode === "replace" && (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs leading-relaxed text-amber-200">

              <AlertTriangle
                size={17}
                className="shrink-0"
              />

              Replacing a draft overwrites its
              existing lesson content. Automatic
              rollback is not available.

            </div>
          )}

        </section>

      </div>

      {/* RIGHT SIDE */}

      <aside className="min-w-0 space-y-5">

        <section className="rounded-2xl border border-khaki/10 bg-panel p-5">

          <div className="flex items-center gap-3">

            <ShieldCheck
              size={23}
              className="text-khaki"
            />

            <h2 className="font-heading text-2xl font-bold">
              Import Rules
            </h2>

          </div>

          <div className="mt-5 space-y-4">

            {[
              "Existing subject and topic slugs required.",
              "Maximum 50 lessons per batch.",
              "At least one reference per lesson.",
              "Duplicate topic mappings are rejected.",
              "Published and verified content is protected.",
              "All imported lessons require verification.",
            ].map((rule) => (
              <div
                key={rule}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-muted"
              >
                <CheckCircle2
                  size={15}
                  className="mt-0.5 shrink-0 text-khaki"
                />

                {rule}
              </div>
            ))}

          </div>

        </section>

        <section className="rounded-2xl border border-khaki/10 bg-panel p-5">

          <h2 className="font-heading text-2xl font-bold">
            Ready to Validate
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-muted">
            Validate the selected file and review
            topic mappings before making any
            database changes.
          </p>

          <div className="my-5 flex items-center justify-between border-y border-khaki/10 py-4">

            <span className="text-xs text-muted">
              Lessons detected
            </span>

            <strong className="font-heading text-3xl text-khaki">
              {file?.lessonCount ?? 0}
            </strong>

          </div>

          <button
            type="button"
            disabled={!file || disabled}
            onClick={onPreview}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-khaki px-4 py-3.5 text-sm font-semibold text-olive transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >

            {previewing ? (
              <>
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
                Validating...
              </>
            ) : (
              <>
                Validate & Preview
                <ArrowRight size={17} />
              </>
            )}

          </button>

        </section>

      </aside>

    </div>
  );
}
