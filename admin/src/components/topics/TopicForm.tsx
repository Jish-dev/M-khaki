import {
  useState,
  useEffect,
  useRef,
} from "react";

import type { FormEvent } from "react";

import {
  BookOpen,
  X,
  Save,
  LoaderCircle,
  AlertCircle,
  Info,
} from "lucide-react";

import {
  generateSubjectSlug,
} from "../../config/subjectConfig";

import type {
  AdminSubject,
} from "../../types/subject";

import type {
  AdminTopic,
  TopicFormData,
  Difficulty,
  ExamType,
} from "../../types/topic";

interface TopicFormProps {
  topic: AdminTopic | null;
  subjects: AdminSubject[];
  selectedSubject: string;
  saving: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (
    data: TopicFormData
  ) => Promise<boolean>;
}

export default function TopicForm({
  topic,
  subjects,
  selectedSubject,
  saving,
  error,
  onClose,
  onSubmit,
}: TopicFormProps) {
  const isEditing = Boolean(topic);

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const [slugEdited, setSlugEdited] =
    useState(isEditing);

  const [validationError, setValidationError] =
    useState("");

  const [form, setForm] =
    useState<TopicFormData>(() => {
      if (topic) {
        return {
          subject: topic.subject?._id || "",
          title: topic.title,
          titleMl: topic.titleMl,
          slug: topic.slug,
          description: topic.description || "",
          difficulty: topic.difficulty,
          estimatedMinutes: topic.estimatedMinutes,
          examTypes: [...topic.examTypes],
          order: topic.order,
        };
      }

      return {
        subject: subjects.some(
          (subject) =>
            subject._id === selectedSubject &&
            subject.isActive
        )
          ? selectedSubject
          : "",
        title: "",
        titleMl: "",
        slug: "",
        description: "",
        difficulty: "beginner",
        estimatedMinutes: 30,
        examTypes: ["CPO", "APB"],
        order: 0,
      };
    });

  // OPEN MODAL

  useEffect(() => {
    const dialog = dialogRef.current;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      dialog?.close();

      document.body.style.overflow =
        previousOverflow;
    };
  }, []);

  // UPDATE FIELD

  const updateField = <
    K extends keyof TopicFormData
  >(
    key: K,
    value: TopicFormData[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setValidationError("");
  };

  // TITLE AND AUTO SLUG

  const handleTitleChange = (value: string) => {
    setForm((previous) => ({
      ...previous,
      title: value,
      slug:
        !isEditing && !slugEdited
          ? generateSubjectSlug(value)
          : previous.slug,
    }));

    setValidationError("");
  };

  // EXAM TYPE SELECTION

  const toggleExam = (exam: ExamType) => {
    setForm((previous) => ({
      ...previous,

      examTypes: previous.examTypes.includes(exam)
        ? previous.examTypes.filter(
            (item) => item !== exam
          )
        : [...previous.examTypes, exam],
    }));

    setValidationError("");
  };

  // SUBMIT FORM

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (saving) return;

    const payload: TopicFormData = {
      ...form,
      title: form.title.trim(),
      titleMl: form.titleMl.trim(),
      slug: form.slug.trim().toLowerCase(),
      description: form.description.trim(),
    };

    if (
      !payload.subject ||
      !payload.title ||
      !payload.titleMl
    ) {
      setValidationError(
        "Subject and both topic titles are required."
      );
      return;
    }

    if (
      !isEditing &&
      !subjects.some(
        (subject) =>
          subject._id === payload.subject &&
          subject.isActive
      )
    ) {
      setValidationError(
        "Select an active subject."
      );
      return;
    }

    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
        payload.slug
      )
    ) {
      setValidationError(
        "Enter a valid English slug."
      );
      return;
    }

    if (payload.examTypes.length === 0) {
      setValidationError(
        "Select at least one exam type."
      );
      return;
    }

    if (
      !Number.isInteger(payload.estimatedMinutes) ||
      payload.estimatedMinutes < 1
    ) {
      setValidationError(
        "Study duration must be a positive integer."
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

    setValidationError("");

    await onSubmit(payload);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="topic-form-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!saving) onClose();
      }}
      className="
        fixed inset-0 m-auto
        w-[calc(100%-24px)]
        max-w-2xl max-h-[90dvh]
        rounded-2xl bg-panel text-cream
        border border-military
        overflow-hidden shadow-2xl
        backdrop:bg-black/70
        backdrop:backdrop-blur-sm
      "
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col max-h-[90dvh]"
      >
        {/* HEADER */}

        <header className="flex items-center justify-between gap-4 p-5 border-b border-military shrink-0">

          <div className="flex items-center gap-3">

            <div className="w-12 h-12 rounded-xl bg-military text-khaki flex items-center justify-center">

              <BookOpen size={23} />

            </div>

            <div>

              <h2
                id="topic-form-title"
                className="font-heading text-3xl font-bold"
              >
                {isEditing
                  ? "Edit Topic"
                  : "Create Topic"}
              </h2>

              <p className="text-xs text-muted mt-1">
                Manage syllabus information
              </p>

            </div>

          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close topic editor"
            className="text-muted hover:text-cream"
          >
            <X size={22} />
          </button>

        </header>

        {/* FORM BODY */}

        <div className="p-5 md:p-6 overflow-y-auto flex-1 min-h-0">

          {(validationError || error) && (
            <div
              role="alert"
              className="flex gap-3 p-4 mb-5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm"
            >

              <AlertCircle
                size={18}
                className="shrink-0"
              />

              {validationError || error}

            </div>
          )}

          <fieldset
            disabled={saving}
            className="space-y-5"
          >

            {/* SUBJECT */}

            <div>

              <label
                htmlFor="topic-subject"
                className="block text-sm font-medium mb-2"
              >
                Subject *
              </label>

              <select
                id="topic-subject"
                required
                disabled={isEditing}
                value={form.subject}
                onChange={(event) =>
                  updateField(
                    "subject",
                    event.target.value
                  )
                }
                className="admin-input admin-filter-input"
              >

                <option value="">
                  Select subject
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
                    >
                      {subject.name}
                      {!subject.isActive
                        ? " (Inactive)"
                        : ""}
                    </option>
                  ))}

              </select>

              {isEditing && (
                <p className="text-xs text-muted mt-2">
                  Subject is locked to preserve existing
                  learning progress.
                </p>
              )}

            </div>

            {/* TITLES */}

            <div className="grid md:grid-cols-2 gap-4">

              <div>

                <label
                  htmlFor="topic-title"
                  className="block text-sm font-medium mb-2"
                >
                  Topic Title *
                </label>

                <input
                  id="topic-title"
                  required
                  value={form.title}
                  onChange={(event) =>
                    handleTitleChange(
                      event.target.value
                    )
                  }
                  placeholder="Formation of Kerala"
                  className="admin-input"
                />

              </div>

              <div>

                <label
                  htmlFor="topic-title-ml"
                  className="block text-sm font-medium mb-2"
                >
                  Malayalam Title *
                </label>

                <input
                  id="topic-title-ml"
                  required
                  value={form.titleMl}
                  onChange={(event) =>
                    updateField(
                      "titleMl",
                      event.target.value
                    )
                  }
                  placeholder="കേരളപ്പിറവി"
                  className="admin-input font-malayalam"
                />

              </div>

            </div>

            {/* SLUG */}

            <div>

              <label
                htmlFor="topic-slug"
                className="block text-sm font-medium mb-2"
              >
                Topic Slug *
              </label>

              <input
                id="topic-slug"
                required
                readOnly={isEditing}
                value={form.slug}
                onChange={(event) => {
                  setSlugEdited(true);

                  updateField(
                    "slug",
                    event.target.value.toLowerCase()
                  );
                }}
                placeholder="formation-of-kerala"
                className="admin-input"
              />

            </div>

            {/* DESCRIPTION */}

            <div>

              <label
                htmlFor="topic-description"
                className="block text-sm font-medium mb-2"
              >
                Description
              </label>

              <textarea
                id="topic-description"
                rows={4}
                value={form.description}
                onChange={(event) =>
                  updateField(
                    "description",
                    event.target.value
                  )
                }
                placeholder="Brief description of the topic..."
                className="admin-input font-malayalam resize-y"
              />

            </div>

            {/* STUDY CONFIGURATION */}

            <section className="border-t border-military pt-5">

              <p className="text-xs tracking-widest text-khaki font-semibold mb-4">
                STUDY CONFIGURATION
              </p>

              <div className="grid sm:grid-cols-3 gap-4">

                <div>

                  <label
                    htmlFor="topic-difficulty"
                    className="block text-sm font-medium mb-2"
                  >
                    Difficulty
                  </label>

                  <select
                    id="topic-difficulty"
                    value={form.difficulty}
                    onChange={(event) =>
                      updateField(
                        "difficulty",
                        event.target.value as Difficulty
                      )
                    }
                    className="admin-input admin-filter-input"
                  >

                    <option value="beginner">
                      Beginner
                    </option>

                    <option value="intermediate">
                      Intermediate
                    </option>

                    <option value="advanced">
                      Advanced
                    </option>

                  </select>

                </div>

                <div>

                  <label
                    htmlFor="topic-duration"
                    className="block text-sm font-medium mb-2"
                  >
                    Duration (min)
                  </label>

                  <input
                    id="topic-duration"
                    type="number"
                    required
                    min={1}
                    step={1}
                    value={
                      Number.isNaN(form.estimatedMinutes)
                        ? ""
                        : form.estimatedMinutes
                    }
                    onChange={(event) =>
                      updateField(
                        "estimatedMinutes",
                        event.target.valueAsNumber
                      )
                    }
                    className="admin-input"
                  />

                </div>

                <div>

                  <label
                    htmlFor="topic-order"
                    className="block text-sm font-medium mb-2"
                  >
                    Display Order
                  </label>

                  <input
                    id="topic-order"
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

            {/* EXAM TYPES */}

            <section className="border-t border-military pt-5">

              <p className="text-sm font-medium mb-3">
                Applicable Exams *
              </p>

              <div className="grid grid-cols-2 gap-3">

                {(["CPO", "APB"] as ExamType[])
                  .map((exam) => (
                    <label
                      key={exam}
                      className={`
                        flex items-center gap-3
                        p-4 rounded-xl border
                        cursor-pointer transition-colors
                        ${
                          form.examTypes.includes(exam)
                            ? "bg-military border-khaki"
                            : "bg-olive border-military"
                        }
                      `}
                    >

                      <input
                        type="checkbox"
                        checked={
                          form.examTypes.includes(exam)
                        }
                        onChange={() => toggleExam(exam)}
                        className="w-4 h-4 accent-khaki"
                      />

                      <div>

                        <p className="font-semibold text-sm">
                          {exam}
                        </p>

                        <p className="text-[10px] text-muted mt-1">
                          {exam === "CPO"
                            ? "Civil Police Officer"
                            : "Armed Police Battalion"}
                        </p>

                      </div>

                    </label>
                  ))}

              </div>

            </section>

            {/* INFORMATION */}

            <div className="flex items-start gap-3 p-4 rounded-xl bg-olive border border-military">

              <Info
                size={18}
                className="text-khaki shrink-0 mt-0.5"
              />

              <p className="text-xs text-muted leading-relaxed">

                {isEditing
                  ? "Metadata changes other than display order reset verification and move the topic to draft."
                  : "New topics are saved as drafts. Add lesson content and source references before verification and publishing."}

              </p>

            </div>

          </fieldset>

        </div>

        {/* FOOTER */}

        <footer className="flex items-center justify-end gap-3 p-5 border-t border-military shrink-0">

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="px-5 py-3 border border-military rounded-lg text-sm text-muted hover:text-cream"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="admin-primary-button"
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
              : isEditing
                ? "Save Changes"
                : "Create Topic"}

          </button>

        </footer>

      </form>

    </dialog>
  );
}