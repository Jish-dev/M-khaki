import {
  useState,
  useEffect,
  useRef,
} from "react";

import type {
  FormEvent,
} from "react";

import {
  X,
  Save,
  LoaderCircle,
  AlertCircle,
  Check,
  BookOpen,
  Info,
} from "lucide-react";

import {
  DEFAULT_SUBJECT_FORM,
  SUBJECT_COLORS,
  SUBJECT_ICONS,
  generateSubjectSlug,
  getSubjectIcon,
  getSubjectColor,
} from "../../config/subjectConfig";

import type {
  AdminSubject,
  SubjectFormData,
  SubjectPriority,
} from "../../types/subject";

interface SubjectFormProps {
  subject: AdminSubject | null;
  nextOrder: number;
  saving: boolean;
  error: string;

  onClose: () => void;

  onSubmit: (
    data: SubjectFormData
  ) => Promise<boolean>;
}

export default function SubjectForm({
  subject,
  nextOrder,
  saving,
  error,
  onClose,
  onSubmit,
}: SubjectFormProps) {
  const isEditing = Boolean(subject);

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const [form, setForm] =
    useState<SubjectFormData>(() => {
      if (subject) {
        return {
          name: subject.name,
          nameMl: subject.nameMl,
          slug: subject.slug,
          description:
            subject.description || "",
          icon: subject.icon,
          color: getSubjectColor(
            subject.color
          ),
          priority: subject.priority,
          order: subject.order,
          isActive: subject.isActive,
        };
      }

      return {
        ...DEFAULT_SUBJECT_FORM,
        order: nextOrder,
      };
    });

  const [slugEdited, setSlugEdited] =
    useState(isEditing);

  const [validationError, setValidationError] =
    useState("");

  // ========================================
  // NATIVE MODAL DIALOG
  // ========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      dialog?.close();

      document.body.style.overflow =
        previousOverflow;
    };
  }, []);

  // ========================================
  // UPDATE FORM FIELD
  // ========================================

  const updateField = <
    K extends keyof SubjectFormData
  >(
    key: K,
    value: SubjectFormData[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setValidationError("");
  };

  // ========================================
  // NAME CHANGE + AUTO SLUG
  // ========================================

  const handleNameChange = (
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      name: value,

      slug:
        !isEditing && !slugEdited
          ? generateSubjectSlug(value)
          : previous.slug,
    }));

    setValidationError("");
  };

  // ========================================
  // FORM SUBMIT
  // ========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (saving) return;

    setValidationError("");

    const payload: SubjectFormData = {
      ...form,

      name: form.name.trim(),
      nameMl: form.nameMl.trim(),

      slug: form.slug
        .trim()
        .toLowerCase(),

      description:
        form.description.trim(),

      color: form.color.toUpperCase(),
    };

    if (
      !payload.name ||
      !payload.nameMl
    ) {
      setValidationError(
        "English and Malayalam names are required."
      );

      return;
    }

    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
        payload.slug
      )
    ) {
      setValidationError(
        "Enter a valid slug using lowercase letters, numbers and hyphens."
      );

      return;
    }

    if (
      !/^#[0-9a-fA-F]{6}$/.test(
        payload.color
      )
    ) {
      setValidationError(
        "Enter a valid hexadecimal color."
      );

      return;
    }

    if (
      !Number.isInteger(payload.order) ||
      payload.order < 0
    ) {
      setValidationError(
        "Display order must be a non-negative integer."
      );

      return;
    }

    await onSubmit(payload);
  };

  const PreviewIcon =
    getSubjectIcon(form.icon);

  const previewColor =
    getSubjectColor(form.color);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="subject-form-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!saving) {
          onClose();
        }
      }}
      className="
        fixed inset-0 m-auto
        w-[calc(100%-24px)]
        max-w-3xl
        max-h-[90dvh]
        rounded-2xl
        bg-panel text-cream
        border border-military
        shadow-2xl
        overflow-hidden
        backdrop:bg-black/70
        backdrop:backdrop-blur-sm
      "
    >

      <form
        onSubmit={handleSubmit}
        className="flex flex-col max-h-[90dvh]"
      >

        {/* HEADER */}

        <header className="flex items-center justify-between gap-3 px-5 md:px-7 py-5 border-b border-military shrink-0">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-military flex items-center justify-center text-khaki shrink-0">

              <BookOpen size={22} />

            </div>

            <div>

              <h2
                id="subject-form-title"
                className="font-heading text-3xl font-bold"
              >
                {isEditing
                  ? "Edit Subject"
                  : "Create Subject"}
              </h2>

              <p className="text-xs text-muted mt-1">
                Manage subject information
              </p>

            </div>

          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close subject editor"
            className="p-2 text-muted hover:text-cream"
          >
            <X size={22} />
          </button>

        </header>

        {/* SCROLLABLE FORM BODY */}

        <div className="overflow-y-auto flex-1 min-h-0 p-5 md:p-7">

          {(validationError || error) && (
            <div
              role="alert"
              className="flex items-start gap-3 p-4 mb-5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm"
            >

              <AlertCircle
                size={18}
                className="shrink-0 mt-0.5"
              />

              {validationError || error}

            </div>
          )}

          <fieldset
            disabled={saving}
            className="space-y-6"
          >

            {/* BASIC INFORMATION */}

            <section>

              <p className="text-xs font-semibold tracking-widest text-khaki mb-4">
                BASIC INFORMATION
              </p>

              <div className="grid md:grid-cols-2 gap-4">

                <div>

                  <label
                    htmlFor="subject-name"
                    className="block text-sm font-medium mb-2"
                  >
                    Subject Name *
                  </label>

                  <input
                    id="subject-name"
                    autoFocus
                    type="text"
                    required
                    value={form.name}
                    onChange={(event) =>
                      handleNameChange(
                        event.target.value
                      )
                    }
                    placeholder="Indian History"
                    className="admin-input"
                  />

                </div>

                <div>

                  <label
                    htmlFor="subject-name-ml"
                    className="block text-sm font-medium mb-2"
                  >
                    Malayalam Name *
                  </label>

                  <input
                    id="subject-name-ml"
                    type="text"
                    required
                    value={form.nameMl}
                    onChange={(event) =>
                      updateField(
                        "nameMl",
                        event.target.value
                      )
                    }
                    placeholder="ഇന്ത്യൻ ചരിത്രം"
                    className="admin-input font-malayalam"
                  />

                </div>

              </div>

              {/* SLUG */}

              <div className="mt-4">

                <label
                  htmlFor="subject-slug"
                  className="block text-sm font-medium mb-2"
                >
                  Subject Slug *
                </label>

                <input
                  id="subject-slug"
                  type="text"
                  required
                  readOnly={isEditing}
                  value={form.slug}
                  onChange={(event) => {
                    setSlugEdited(true);

                    updateField(
                      "slug",
                      event.target.value
                        .toLowerCase()
                    );
                  }}
                  placeholder="indian-history"
                  className={`
                    admin-input
                    ${
                      isEditing
                        ? "opacity-60"
                        : ""
                    }
                  `}
                />

                <p className="flex items-start gap-1.5 text-xs text-muted mt-2">

                  <Info
                    size={13}
                    className="shrink-0 mt-0.5"
                  />

                  {isEditing
                    ? "Existing slug is locked to preserve syllabus links."
                    : "Used as the unique subject URL."}

                </p>

              </div>

              {/* DESCRIPTION */}

              <div className="mt-4">

                <label
                  htmlFor="subject-description"
                  className="block text-sm font-medium mb-2"
                >
                  Description
                </label>

                <textarea
                  id="subject-description"
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    updateField(
                      "description",
                      event.target.value
                    )
                  }
                  placeholder="Brief description of this subject..."
                  className="admin-input resize-y"
                />

              </div>

            </section>

            {/* PRIORITY AND ORDER */}

            <section className="border-t border-military pt-5">

              <p className="text-xs font-semibold tracking-widest text-khaki mb-4">
                SYLLABUS CONFIGURATION
              </p>

              <div className="grid grid-cols-2 gap-4">

                <div>

                  <label
                    htmlFor="subject-priority"
                    className="block text-sm font-medium mb-2"
                  >
                    Priority
                  </label>

                  <select
                    id="subject-priority"
                    value={form.priority}
                    onChange={(event) =>
                      updateField(
                        "priority",
                        event.target.value as SubjectPriority
                      )
                    }
                    className="admin-input"
                  >
                    <option value="low">
                      Low
                    </option>

                    <option value="medium">
                      Medium
                    </option>

                    <option value="high">
                      High
                    </option>
                  </select>

                </div>

                <div>

                  <label
                    htmlFor="subject-order"
                    className="block text-sm font-medium mb-2"
                  >
                    Display Order
                  </label>

                  <input
                    id="subject-order"
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={
                      Number.isNaN(form.order)
                        ? ""
                        : form.order
                    }
                    onChange={(event) =>
                      updateField(
                        "order",
                        event.target.valueAsNumber
                      )
                    }
                    className="admin-input"
                  />

                </div>

              </div>

            </section>

            {/* COLOR SELECTION */}

            <section className="border-t border-military pt-5">

              <p className="text-xs font-semibold tracking-widest text-khaki mb-4">
                SUBJECT APPEARANCE
              </p>

              <p className="text-sm font-medium mb-3">
                Subject Color
              </p>

              <div className="grid grid-cols-8 gap-2">

                {SUBJECT_COLORS.map(
                  (color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={`Select color ${color}`}
                      aria-pressed={
                        form.color.toUpperCase() ===
                        color.toUpperCase()
                      }
                      title={color}
                      onClick={() =>
                        updateField(
                          "color",
                          color
                        )
                      }
                      className="h-9 rounded-lg flex items-center justify-center border border-white/10 hover:scale-105 transition-transform"
                      style={{
                        backgroundColor: color,
                      }}
                    >

                      {form.color.toUpperCase() ===
                        color.toUpperCase() && (
                        <Check
                          size={19}
                          className="text-olive"
                        />
                      )}

                    </button>
                  )
                )}

              </div>

              {/* CUSTOM COLOR */}

              <div className="flex items-center gap-3 mt-4">

                <input
                  type="color"
                  aria-label="Custom subject color"
                  value={previewColor}
                  onChange={(event) =>
                    updateField(
                      "color",
                      event.target.value
                    )
                  }
                  className="w-12 h-11 bg-olive rounded-lg border border-military p-1 cursor-pointer"
                />

                <input
                  type="text"
                  aria-label="Hexadecimal color"
                  value={form.color}
                  maxLength={7}
                  onChange={(event) =>
                    updateField(
                      "color",
                      event.target.value
                    )
                  }
                  placeholder="#C3B091"
                  className="admin-input max-w-40 uppercase"
                />

                <span className="text-xs text-muted">
                  Custom color
                </span>

              </div>

              {/* ICON SELECTION */}

              <p className="text-sm font-medium mt-6 mb-3">
                Subject Icon
              </p>

              <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">

                {Object.entries(
                  SUBJECT_ICONS
                ).map(([name, Icon]) => (
                  <button
                    key={name}
                    type="button"
                    title={name}
                    aria-label={`Select ${name} icon`}
                    aria-pressed={
                      form.icon === name
                    }
                    onClick={() =>
                      updateField(
                        "icon",
                        name
                      )
                    }
                    className={`
                      h-11 rounded-lg border
                      flex items-center
                      justify-center
                      transition-colors
                      ${
                        form.icon === name
                          ? "bg-military border-khaki"
                          : "bg-olive border-military hover:border-khaki/40"
                      }
                    `}
                  >

                    <Icon
                      size={21}
                      style={{
                        color:
                          form.icon === name
                            ? previewColor
                            : "#9CA394",
                      }}
                    />

                  </button>
                ))}

              </div>

              <p className="text-xs text-muted mt-3">
                Selected icon: {form.icon}
              </p>

            </section>

            {/* ACTIVE STATUS */}

            <section className="border-t border-military pt-5">

              <label className="flex items-center justify-between gap-4 bg-olive rounded-xl p-4 cursor-pointer">

                <div>

                  <p className="text-sm font-medium">
                    Active Subject
                  </p>

                  <p className="text-xs text-muted mt-1 leading-relaxed">
                    Make this subject available
                    in the student Knowledge Base.
                  </p>

                </div>

                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    updateField(
                      "isActive",
                      event.target.checked
                    )
                  }
                  className="w-5 h-5 accent-khaki shrink-0"
                />

              </label>

              {isEditing &&
                subject?.isActive &&
                !form.isActive && (
                  <p className="text-xs text-amber-300 mt-3">
                    Deactivating this subject hides
                    it from the student Knowledge Base.
                    Existing topics and progress
                    will not be deleted.
                  </p>
                )}

            </section>

            {/* LIVE PREVIEW */}

            <section className="border-t border-military pt-5">

              <p className="text-xs font-semibold tracking-widest text-khaki mb-4">
                LIVE PREVIEW
              </p>

              <div
                className="rounded-xl border bg-olive p-4"
                style={{
                  borderColor:
                    `${previewColor}40`,
                }}
              >

                <div className="flex items-center gap-4">

                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor:
                        `${previewColor}18`,

                      color: previewColor,
                    }}
                  >

                    <PreviewIcon size={28} />

                  </div>

                  <div className="min-w-0 flex-1">

                    <h3 className="font-heading text-2xl font-bold wrap-break-word">
                      {form.name ||
                        "Subject Name"}
                    </h3>

                    <p className="font-malayalam text-sm text-muted mt-1 wrap-break-word">
                      {form.nameMl ||
                        "വിഷയത്തിന്റെ പേര്"}
                    </p>

                  </div>

                  <span
                    className={`
                      text-[10px] font-semibold
                      ${
                        form.isActive
                          ? "text-emerald-400"
                          : "text-muted"
                      }
                    `}
                  >
                    {form.isActive
                      ? "Active"
                      : "Inactive"}
                  </span>

                </div>

              </div>

            </section>

          </fieldset>

        </div>

        {/* FOOTER */}

        <footer className="border-t border-military p-5 flex items-center justify-end gap-3 shrink-0">

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="px-5 py-3 rounded-lg border border-military text-sm text-muted hover:text-cream"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="admin-primary-button"
          >

            {saving ? (
              <>
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />

                Saving...
              </>
            ) : (
              <>
                <Save size={17} />

                {isEditing
                  ? "Save Changes"
                  : "Create Subject"}
              </>
            )}

          </button>

        </footer>

      </form>

    </dialog>
  );
}