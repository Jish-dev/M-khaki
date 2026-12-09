
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  AlertTriangle,
  BookOpen,
  FileText,
  LoaderCircle,
  Save,
  X,
} from "lucide-react";

import {
  SOURCE_TYPES,
  SOURCE_TYPE_LABELS,
  SOURCE_LANGUAGE_LABELS,
  createEmptySource,
  createSourceForm,
  type SourceDetails,
  type SourceFormData,
  type SourceSubject,
} from "../../types/source";

import {
  createSource,
  updateSource,
  getSourceById,
} from "../../services/sourceService";

import { getApiError } from "../../services/api";

interface Props {
  source: SourceDetails | null;
  subjects: SourceSubject[];

  onClose: () => void;
  onSaved: (message: string) => void;
}

export default function SourceForm({
  source,
  subjects,
  onClose,
  onSaved,
}: Props) {
  const [form, setForm] =
    useState<SourceFormData>(() =>
      source
        ? createSourceForm(source)
        : createEmptySource()
    );

  const [tagsInput, setTagsInput] = useState(
    source?.tags.join(", ") || ""
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const saveLock = useRef(false);

  const initialForm = useRef(
    JSON.stringify(form)
  );

  const initialTags = useRef(tagsInput);

  const isDirty =
    JSON.stringify(form) !== initialForm.current ||
    tagsInput !== initialTags.current;

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      dialog?.close();
    };
  }, []);

  // ========================================
  // UNSAVED CHANGES
  // ========================================

  useEffect(() => {
    if (!isDirty && !saving) return;

    function handleBeforeUnload(
      event: BeforeUnloadEvent
    ) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener(
      "beforeunload",
      handleBeforeUnload
    );

    return () =>
      window.removeEventListener(
        "beforeunload",
        handleBeforeUnload
      );
  }, [isDirty, saving]);

  function closeForm() {
    if (saveLock.current) return;

    if (
      isDirty &&
      !window.confirm(
        "Discard unsaved source changes?"
      )
    ) {
      return;
    }

    onClose();
  }

  function updateField<
    K extends keyof SourceFormData
  >(key: K, value: SourceFormData[K]) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function numberValue(value: string) {
    return value === "" ? null : Number(value);
  }

  // ========================================
  // VALIDATION
  // ========================================

  function validate(
    payload: SourceFormData
  ): string | null {
    if (payload.title.length < 2) {
      return "Enter a valid source title.";
    }

    if (payload.excerpt.length < 30) {
      return "Reference excerpt must contain at least 30 characters.";
    }

    if (payload.excerpt.length > 50000) {
      return "Reference excerpt cannot exceed 50,000 characters.";
    }

    if (payload.url) {
      try {
        const url = new URL(payload.url);

        if (
          !["http:", "https:"].includes(
            url.protocol
          ) ||
          url.username ||
          url.password
        ) {
          return "Enter a valid HTTP or HTTPS URL.";
        }
      } catch {
        return "Enter a valid reference URL.";
      }
    }

    if (
      payload.pageFrom !== null &&
      (
        !Number.isInteger(payload.pageFrom) ||
        payload.pageFrom < 1 ||
        payload.pageFrom > 100000
      )
    ) {
      return "Enter a valid starting page.";
    }

    if (
      payload.pageTo !== null &&
      (
        !Number.isInteger(payload.pageTo) ||
        payload.pageTo > 100000 ||
        payload.pageFrom === null ||
        payload.pageTo < payload.pageFrom
      )
    ) {
      return "Enter a valid page range.";
    }

    if (
      payload.publicationYear !== null &&
      (
        !Number.isInteger(
          payload.publicationYear
        ) ||
        payload.publicationYear < 1000 ||
        payload.publicationYear > 2100
      )
    ) {
      return "Enter a valid publication year.";
    }

    if (payload.tags.length > 20) {
      return "Maximum 20 tags are allowed.";
    }

    if (
      payload.tags.some(
        (tag) => tag.length > 50
      )
    ) {
      return "Each tag must contain no more than 50 characters.";
    }

    return null;
  }

  // ========================================
  // SAVE SOURCE
  // ========================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saveLock.current) return;

    setError("");

    const payload: SourceFormData = {
      ...form,

      title: form.title.trim(),
      titleMl: form.titleMl.trim(),

      author: form.author.trim(),
      publisher: form.publisher.trim(),
      edition: form.edition.trim(),

      url: form.url.trim(),

      description: form.description.trim(),
      excerpt: form.excerpt.trim(),

      tags: [
        ...new Set(
          tagsInput
            .split(",")
            .map((tag) =>
              tag.trim().toLowerCase()
            )
            .filter(Boolean)
        ),
      ],
    };

    const validationError = validate(payload);

    if (validationError) {
      setError(validationError);
      return;
    }

    let changes: Partial<SourceFormData> = {};

    if (source) {
      const original = createSourceForm(source);

      changes = Object.fromEntries(
        Object.entries(payload).filter(
          ([key, value]) =>
            JSON.stringify(value) !==
            JSON.stringify(
              original[key as keyof SourceFormData]
            )
        )
      ) as Partial<SourceFormData>;

      if (Object.keys(changes).length === 0) {
        onClose();
        return;
      }
    }

    if (
      source?.verificationStatus === "verified" &&
      !window.confirm(
        "Editing this verified source will reset its verification status. Continue?"
      )
    ) {
      return;
    }

    saveLock.current = true;
    setSaving(true);

    try {
      if (source) {
        const latest = await getSourceById(
          source._id
        );

        if (
          latest.updatedAt !== source.updatedAt ||
          latest.status !== "active"
        ) {
          setError(
            "This source has changed. Copy your unsaved text, close the editor and reopen the source."
          );

          return;
        }
      }

      const response = source
        ? await updateSource(source._id, changes)
        : await createSource(payload);

      onSaved(
        response.message ||
          "Reference source saved successfully."
      );
    } catch (error) {
      setError(
        getApiError(
          error,
          "Unable to save source."
        )
      );
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="sl-dialog"
      aria-labelledby="source-form-title"
      onCancel={(event) => {
        event.preventDefault();
        closeForm();
      }}
    >
      <div className="sl-modal-header">
        <div className="sl-modal-heading">
          <div className="sl-source-icon">
            <BookOpen size={22} />
          </div>

          <div>
            <h2 id="source-form-title">
              {source
                ? "Edit Reference Source"
                : "Add Reference Source"}
            </h2>

            <p>
              Mission Khaki Source Library
            </p>
          </div>
        </div>

        <button
          type="button"
          className="sl-icon-button"
          aria-label="Close editor"
          disabled={saving}
          onClick={closeForm}
        >
          <X size={21} />
        </button>
      </div>

      <form
        className="sl-modal-form"
        onSubmit={handleSubmit}
      >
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

          {source?.verificationStatus ===
            "verified" && (
            <div className="sl-alert sl-alert-warning">
              <AlertTriangle size={18} />

              Saving changes will require
              re-verification of this source.
            </div>
          )}

          <fieldset disabled={saving}>
            <div className="sl-section-heading">
              <BookOpen size={18} />
              Source Information
            </div>

            <div className="sl-form-grid">
              <label className="sl-field">
                Source title *
                <input
                  className="sl-input"
                  value={form.title}
                  maxLength={300}
                  required
                  onChange={(event) =>
                    updateField(
                      "title",
                      event.target.value
                    )
                  }
                  placeholder="Enter reference title"
                />
              </label>

              <label className="sl-field">
                Malayalam title
                <input
                  className="sl-input sl-ml"
                  value={form.titleMl}
                  maxLength={300}
                  onChange={(event) =>
                    updateField(
                      "titleMl",
                      event.target.value
                    )
                  }
                  placeholder="മലയാളത്തിലുള്ള പേര്"
                />
              </label>

              <label className="sl-field">
                Source category *
                <select
                  className="sl-input"
                  value={form.sourceType}
                  onChange={(event) =>
                    updateField(
                      "sourceType",
                      event.target.value as
                        SourceFormData["sourceType"]
                    )
                  }
                >
                  {SOURCE_TYPES.map((type) => (
                    <option
                      key={type}
                      value={type}
                    >
                      {SOURCE_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="sl-field">
                Language
                <select
                  className="sl-input"
                  value={form.language}
                  onChange={(event) =>
                    updateField(
                      "language",
                      event.target.value as
                        SourceFormData["language"]
                    )
                  }
                >
                  {Object.entries(
                    SOURCE_LANGUAGE_LABELS
                  ).map(([value, label]) => (
                    <option
                      key={value}
                      value={value}
                    >
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="sl-field sl-full">
                Related subject
                <select
                  className="sl-input"
                  value={form.subject || ""}
                  onChange={(event) =>
                    updateField(
                      "subject",
                      event.target.value || null
                    )
                  }
                >
                  <option value="">
                    General / Multiple Subjects
                  </option>

                  {subjects
                    .filter(
                      (subject) =>
                        subject.isActive ||
                        subject._id === form.subject
                    )
                    .map((subject) => (
                      <option
                        key={subject._id}
                        value={subject._id}
                        disabled={!subject.isActive}
                      >
                        {subject.name}
                        {!subject.isActive
                          ? " (Inactive)"
                          : ""}
                      </option>
                    ))}
                </select>
              </label>

              <label className="sl-field">
                Author
                <input
                  className="sl-input"
                  value={form.author}
                  maxLength={200}
                  onChange={(event) =>
                    updateField(
                      "author",
                      event.target.value
                    )
                  }
                  placeholder="Author / Organization"
                />
              </label>

              <label className="sl-field">
                Publisher
                <input
                  className="sl-input"
                  value={form.publisher}
                  maxLength={200}
                  onChange={(event) =>
                    updateField(
                      "publisher",
                      event.target.value
                    )
                  }
                  placeholder="Publisher name"
                />
              </label>

              <label className="sl-field">
                Edition
                <input
                  className="sl-input"
                  value={form.edition}
                  maxLength={100}
                  onChange={(event) =>
                    updateField(
                      "edition",
                      event.target.value
                    )
                  }
                  placeholder="Edition / Volume"
                />
              </label>

              <label className="sl-field">
                Publication year
                <input
                  className="sl-input"
                  type="number"
                  min={1000}
                  max={2100}
                  value={form.publicationYear ?? ""}
                  onChange={(event) =>
                    updateField(
                      "publicationYear",
                      numberValue(event.target.value)
                    )
                  }
                  placeholder="2026"
                />
              </label>

              <label className="sl-field sl-full">
                Reference URL
                <input
                  className="sl-input"
                  type="url"
                  value={form.url}
                  maxLength={2000}
                  onChange={(event) =>
                    updateField(
                      "url",
                      event.target.value
                    )
                  }
                  placeholder="https://..."
                />
              </label>

              <label className="sl-field">
                Page from
                <input
                  className="sl-input"
                  type="number"
                  min={1}
                  max={100000}
                  value={form.pageFrom ?? ""}
                  onChange={(event) =>
                    updateField(
                      "pageFrom",
                      numberValue(event.target.value)
                    )
                  }
                />
              </label>

              <label className="sl-field">
                Page to
                <input
                  className="sl-input"
                  type="number"
                  min={1}
                  max={100000}
                  value={form.pageTo ?? ""}
                  onChange={(event) =>
                    updateField(
                      "pageTo",
                      numberValue(event.target.value)
                    )
                  }
                />
              </label>

              <label className="sl-field sl-full">
                Description
                <textarea
                  className="sl-input"
                  rows={3}
                  value={form.description}
                  maxLength={5000}
                  onChange={(event) =>
                    updateField(
                      "description",
                      event.target.value
                    )
                  }
                  placeholder="Brief information about this reference..."
                />
              </label>
            </div>

            <div className="sl-section-heading">
              <FileText size={18} />
              Reference Material
            </div>

            <label className="sl-field">
              Actual source excerpt *

              <textarea
                className="sl-input sl-excerpt-editor sl-ml"
                value={form.excerpt}
                required
                minLength={30}
                maxLength={50000}
                onChange={(event) =>
                  updateField(
                    "excerpt",
                    event.target.value
                  )
                }
                placeholder="പഠനത്തിനാവശ്യമായ യഥാർത്ഥ റഫറൻസ് വിവരങ്ങൾ ഇവിടെ ചേർക്കുക..."
              />
            </label>

            <div className="sl-editor-meta">
              <span>
                {
                  form.excerpt
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean).length
                } words
              </span>

              <span>
                {form.excerpt.length.toLocaleString()}
                {" / 50,000 characters"}
              </span>
            </div>

            {form.excerpt.length > 12000 && (
              <div className="sl-alert sl-alert-warning">
                Mithra AI currently accepts up to
                12,000 characters per reference.
                Longer excerpts will be truncated
                during AI selection.
              </div>
            )}

            <p className="sl-help">
              Use authentic reference excerpts
              that you are permitted to store
              and process. Do not include private
              or confidential information.
            </p>

            <label className="sl-field">
              Tags
              <input
                className="sl-input"
                value={tagsInput}
                maxLength={1100}
                onChange={(event) =>
                  setTagsInput(event.target.value)
                }
                placeholder="kerala, history, constitution"
              />

              <small>
                Separate tags using commas.
                Maximum 20 tags.
              </small>
            </label>
          </fieldset>
        </div>

        <div className="sl-modal-footer">
          <span className="sl-help">
            {isDirty
              ? "Unsaved changes"
              : "Source verification is mandatory"}
          </span>

          <div className="sl-button-group">
            <button
              type="button"
              className="sl-secondary-button"
              disabled={saving}
              onClick={closeForm}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="sl-primary-button"
              disabled={saving}
            >
              {saving ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {saving
                ? "Saving..."
                : "Save Source"}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
