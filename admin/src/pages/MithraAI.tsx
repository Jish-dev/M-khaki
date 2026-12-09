import {
  Link,
  useBlocker,
} from "react-router-dom";

import { useEffect } from "react";

import {
  BrainCircuit,
  Sparkles,
  ShieldCheck,
  LibraryBig,
  Plus,
  Trash2,
  LoaderCircle,
  Save,
  AlertCircle,
  CircleCheck,
  FilePenLine,
  ClipboardCheck,
  Cpu,
  BookOpen,
  Square,
} from "lucide-react";

import {
  useMithraAI,
} from "../hooks/useMithraAI";

import AIContentPreview from
  "../components/ai/AIContentPreview";

import VerifiedSourcePicker from
  "../components/ai/VerifiedSourcePicker";

export default function MithraAI() {
  const ai = useMithraAI();

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      (
        ai.busy ||
        Boolean(ai.generated && !ai.saved)
      ) &&
      currentLocation.pathname !==
      nextLocation.pathname
  );

  useEffect(() => {
    if (blocker.state !== "blocked") {
      return;
    }

    if (ai.busy) {
      window.alert(
        "Wait for the current AI operation to finish."
      );

      blocker.reset();
      return;
    }

    if (
      window.confirm(
        "Leave and discard unsaved AI content?"
      )
    ) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [blocker, ai.busy]);

  return (
    <div className="review-page">

      {/* HERO */}

      <section className="mithra-hero">

        <div className="mithra-hero-icon">
          <BrainCircuit size={42} />
        </div>

        <div className="flex-1 min-w-0">

          <p className="review-eyebrow">
            Mission Khaki Intelligence
          </p>

          <h1 className="font-heading text-5xl font-bold mt-2">
            MITHRA AI
          </h1>

          <p className="text-sm text-muted mt-2">
            Intelligent PSC Content Studio
          </p>

        </div>

        <div className="mithra-provider-status">

          <Cpu size={18} />

          <div>

            <p className="text-xs font-semibold">
              {ai.loading
                ? "Checking AI..."
                : ai.status?.configured
                  ? "AI Configured"
                  : "AI Not Configured"}
            </p>

            <p className="text-[11px] text-muted mt-1">
              {ai.status?.model ||
                "Gemini Provider"}
            </p>

          </div>

        </div>

      </section>

      {/* NOTIFICATIONS */}

      {ai.error && (
        <div
          role="alert"
          className="studio-error-banner"
        >
          <AlertCircle size={18} />
          {ai.error}
        </div>
      )}

      {ai.notice && (
        <div
          role="status"
          className="review-info-banner"
        >
          <CircleCheck size={18} />
          {ai.notice}
        </div>
      )}

      {/* MAIN WORKSPACE */}

      <div className="mithra-workspace">

        {/* LEFT SIDE */}

        <div className="space-y-5 min-w-0">

          <section className="review-panel">

            <h2 className="font-heading text-2xl font-bold">
              Generation Settings
            </h2>

            <fieldset
              disabled={ai.busy || ai.loading}
              className="mithra-form"
            >

              <label className="mithra-label">

                Subject

                <select
                  className="mithra-input"
                  value={ai.subjectId}
                  onChange={(event) =>
                    ai.setSubjectId(
                      event.target.value
                    )
                  }
                >

                  <option value="">
                    Select Subject
                  </option>

                  {ai.subjects.map(
                    (subject) => (
                      <option
                        key={subject._id}
                        value={subject._id}
                      >
                        {subject.name}
                      </option>
                    )
                  )}

                </select>

              </label>

              <label className="mithra-label">

                Topic

                <select
                  className="mithra-input"
                  value={ai.topicId}
                  disabled={
                    !ai.subjectId ||
                    ai.topicsLoading
                  }
                  onChange={(event) =>
                    ai.setTopicId(
                      event.target.value
                    )
                  }
                >

                  <option value="">
                    {ai.topicsLoading
                      ? "Loading topics..."
                      : "Select Topic"}
                  </option>

                  {ai.topics.map((topic) => (
                    <option
                      key={topic._id}
                      value={topic._id}
                    >
                      {topic.titleMl || topic.title}
                    </option>
                  ))}

                </select>

              </label>

              <label className="mithra-label">

                Learning Level

                <select
                  className="mithra-input"
                  value={ai.difficulty}
                  onChange={(event) =>
                    ai.setDifficulty(
                      event.target.value as
                      typeof ai.difficulty
                    )
                  }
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

              </label>

              <label className="mithra-label">

                Lesson Length

                <select
                  className="mithra-input"
                  value={ai.lessonLength}
                  onChange={(event) =>
                    ai.setLessonLength(
                      event.target.value as
                      typeof ai.lessonLength
                    )
                  }
                >
                  <option value="short">
                    Short
                  </option>

                  <option value="standard">
                    Standard
                  </option>

                  <option value="detailed">
                    Detailed
                  </option>
                </select>

              </label>

              <label className="mithra-label">

                Model Questions

                <select
                  className="mithra-input"
                  value={ai.questionCount}
                  onChange={(event) =>
                    ai.setQuestionCount(
                      Number(event.target.value)
                    )
                  }
                >

                  {[0, 5, 10, 15, 20].map(
                    (count) => (
                      <option
                        key={count}
                        value={count}
                      >
                        {count} Questions
                      </option>
                    )
                  )}

                </select>

              </label>

              <label className="mithra-label">

                Additional Instructions

                <textarea
                  className="mithra-input"
                  rows={4}
                  maxLength={2000}
                  value={ai.instructions}
                  placeholder="Focus on important PSC facts..."
                  onChange={(event) =>
                    ai.setInstructions(
                      event.target.value
                    )
                  }
                />

              </label>

            </fieldset>

          </section>

          {/* VERIFIED SOURCE LIBRARY */}
          <VerifiedSourcePicker
            selectedIds={ai.selectedSourceIds}
            onChange={ai.updateSelectedSources}
            maxSelection={ai.maxLibrarySelection}
            disabled={ai.busy || ai.loading}
          />

          {/* MANUAL REFERENCE MODE */}
          <section className="review-panel">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-heading text-2xl font-bold">Manual References</h2>
                <p className="mt-1 text-xs text-muted">Add external reference excerpts when required.</p>
              </div>
              <label className="flex cursor-pointer items-center gap-3 text-xs text-khaki">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={ai.includeManualReferences}
                  disabled={ai.busy || ai.loading}
                  onChange={(event) => ai.toggleManualReferences(event.target.checked)}
                />
                <span className="relative h-6 w-11 rounded-full bg-olive transition-colors after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-muted after:transition-transform peer-checked:bg-khaki peer-checked:after:translate-x-5 peer-checked:after:bg-olive peer-focus-visible:ring-2 peer-focus-visible:ring-khaki peer-disabled:opacity-40" />
                {ai.includeManualReferences ? "Enabled" : "Disabled"}
              </label>
            </div>
          </section>

          {/* SOURCE MATERIAL */}
          {ai.includeManualReferences && (

            <section className="review-panel">

              <div className="flex items-center justify-between gap-3">

                <div className="flex items-center gap-2">

                  <LibraryBig
                    size={20}
                    className="text-khaki"
                  />

                  <h2 className="font-heading text-xl font-bold">
                    Manual Source Material
                  </h2>

                </div>

                <button
                  type="button"
                  disabled={
                    ai.busy ||
                    ai.totalReferenceCount >= 5
                  }
                  onClick={ai.addReference}
                  className="studio-secondary-button"
                >
                  <Plus size={16} />
                  Add
                </button>

              </div>

              <p className="text-xs text-muted leading-relaxed">
                Paste relevant textbook or official
                reference excerpts. URLs alone
                are not sufficient.
              </p>

              <fieldset
                disabled={ai.busy}
                className="space-y-4"
              >

                {ai.references.map(
                  (reference, index) => (
                    <div
                      key={index}
                      className="mithra-source-form"
                    >

                      <div className="flex items-center justify-between">

                        <span className="review-eyebrow">
                          Reference S{ai.selectedSourceIds.length + index + 1}
                        </span>

                        <button
                          type="button"
                          aria-label={
                            `Remove reference ${index + 1}`
                          }
                          disabled={
                            ai.references.length === 1
                          }
                          onClick={() =>
                            ai.removeReference(index)
                          }
                          className="text-red-400 disabled:opacity-30"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>

                      <label className="mithra-label">

                        Source Title

                        <input
                          className="mithra-input"
                          value={reference.title}
                          maxLength={300}
                          placeholder="SCERT History Textbook"
                          onChange={(event) =>
                            ai.updateReference(
                              index,
                              {
                                title:
                                  event.target.value,
                              }
                            )
                          }
                        />

                      </label>

                      <label className="mithra-label">

                        Reference URL (Optional)

                        <input
                          type="url"
                          className="mithra-input"
                          value={reference.url || ""}
                          placeholder="https://..."
                          onChange={(event) =>
                            ai.updateReference(
                              index,
                              {
                                url:
                                  event.target.value,
                              }
                            )
                          }
                        />

                      </label>

                      <label className="mithra-label">

                        Page Number (Optional)

                        <input
                          type="number"
                          min={1}
                          step={1}
                          className="mithra-input"
                          value={reference.page ?? ""}
                          onChange={(event) =>
                            ai.updateReference(
                              index,
                              {
                                page:
                                  event.target.value
                                    ? Number(
                                      event.target.value
                                    )
                                    : undefined,
                              }
                            )
                          }
                        />

                      </label>

                      <label className="mithra-label">

                        Source Excerpt

                        <textarea
                          className="mithra-input font-malayalam min-h-[240px] md:min-h-[320px] resize-y leading-[2]"
                          rows={7}
                          maxLength={12000}
                          value={reference.excerpt}
                          placeholder="Paste relevant source text..."
                          onChange={(event) =>
                            ai.updateReference(
                              index,
                              {
                                excerpt:
                                  event.target.value,
                              }
                            )
                          }
                        />

                      </label>

                      <p className="text-[11px] text-muted text-right">
                        {reference.excerpt.length}
                        /12000 characters
                      </p>

                    </div>
                  )
                )}

              </fieldset>

              <p className="text-[11px] text-muted leading-relaxed">
                Source excerpts are sent to the configured
                AI provider. Do not include personal or
                confidential information.
              </p>

            </section>

          )}

          {/* REFERENCE SUMMARY */}
          <section className="review-panel">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="review-eyebrow">Generation Readiness</p>
                <h2 className="mt-2 font-heading text-2xl font-bold">Reference Summary</h2>
              </div>
              <strong className="font-heading text-4xl font-bold text-khaki">{ai.totalReferenceCount}/5</strong>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-khaki/10 bg-olive p-4">
                <p className="font-heading text-3xl font-bold">{ai.selectedSourceIds.length}</p>
                <p className="text-xs text-muted">Library Sources</p>
              </div>
              <div className="rounded-xl border border-khaki/10 bg-olive p-4">
                <p className="font-heading text-3xl font-bold">{ai.manualReferenceCount}</p>
                <p className="text-xs text-muted">Manual References</p>
              </div>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-olive" role="progressbar" aria-label="Reference slots used" aria-valuemin={0} aria-valuemax={5} aria-valuenow={Math.min(5, ai.totalReferenceCount)}>
              <div className="h-full rounded-full bg-khaki transition-all" style={{ width: `${Math.min(100, ai.totalReferenceCount * 20)}%` }} />
            </div>
            <p className="text-xs leading-relaxed text-muted">Select one to five combined references. All source excerpts are sent to the configured AI provider; do not include confidential information.</p>
          </section>

          {/* GENERATE BUTTON */}

          <button
            type="button"
            disabled={
              ai.busy ||
              ai.loading ||
              !ai.status?.configured ||
              !ai.topicId ||
              ai.topicsLoading ||
              ai.totalReferenceCount < 1 ||
              ai.totalReferenceCount > 5
            }
            onClick={() => void ai.generate()}
            className="mithra-generate-button"
          >

            {ai.generating ? (
              <LoaderCircle
                size={21}
                className="animate-spin"
              />
            ) : (
              <Sparkles size={21} />
            )}

            {ai.generating
              ? "Mithra is generating..."
              : "Generate with Mithra"}

          </button>

          {ai.generating && (
            <button
              type="button"
              onClick={ai.cancelGeneration}
              className="studio-secondary-button w-full"
            >
              <Square size={15} />
              Cancel Request
            </button>
          )}

        </div>

        {/* RIGHT SIDE */}

        {/* RIGHT SIDE */}

        <div
          className={
            "space-y-5 min-w-0 self-start " +
            ((!ai.generated || ai.generating)
              ? "min-[1150px]:sticky min-[1150px]:top-[96px]"
              : "")
          }
        >
          {ai.generating && (
            <section className="review-panel mithra-generating">

              <div className="mithra-loader">
                <BrainCircuit size={40} />
              </div>

              <h2 className="font-heading text-3xl font-bold">
                Generating Learning Content
              </h2>

              <p className="text-sm text-muted">
                Mithra is processing your reference
                material and preparing the lesson.
              </p>

              <div className="mithra-loading-track">
                <div />
              </div>

              <p className="text-xs text-muted">
                Waiting for AI response...
              </p>

            </section>
          )}

          {!ai.generated && !ai.generating && (
            <section className="review-panel mithra-empty-preview">

              <div className="mithra-hero-icon">
                <BrainCircuit size={40} />
              </div>

              <h2 className="font-heading text-3xl font-bold">
                Ready to Generate
              </h2>

              <p className="text-sm text-muted max-w-sm leading-relaxed">
                Select a topic, provide reference
                material and generate structured
                Malayalam learning content.
              </p>

              <div className="mithra-feature-grid">

                {[
                  "Malayalam Lesson",
                  "Short Notes",
                  "Key Points",
                  "Important Facts",
                  "Model Questions",
                  "Source References",
                ].map((feature) => (
                  <div
                    key={feature}
                    className="mithra-feature"
                  >
                    <BookOpen
                      size={15}
                      className="text-khaki"
                    />
                    {feature}
                  </div>
                ))}

              </div>

            </section>
          )}

          {ai.generated && !ai.generating && (
            <>

              <AIContentPreview
                key={
                  ai.generated.metadata.generatedAt
                }
                lesson={ai.generated}
              />

              <section className="review-panel">

                <div className="flex items-center gap-3">

                  <ShieldCheck
                    size={24}
                    className="text-khaki"
                  />

                  <div>

                    <h2 className="font-heading text-xl font-bold">
                      Draft & Verification
                    </h2>

                    <p className="text-xs text-muted mt-1">
                      AI content is never auto-published.
                    </p>

                  </div>

                </div>

                {!ai.saved && (
                  <button
                    type="button"
                    disabled={ai.busy}
                    onClick={() =>
                      void ai.saveDraft()
                    }
                    className="mithra-generate-button"
                  >

                    {ai.saving ? (
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <Save size={18} />
                    )}

                    {ai.saving
                      ? "Saving Draft..."
                      : "Save AI Draft"}

                  </button>
                )}

                {ai.saved && (
                  <>

                    <div className="review-success-banner">
                      <CircleCheck size={18} />
                      Draft saved successfully.
                    </div>

                    <Link
                      to={
                        `/topics/${ai.generated.topicId}/lesson`
                      }
                      className="studio-editor-button"
                    >
                      <FilePenLine size={17} />
                      Open Lesson Studio
                    </Link>

                    <Link
                      to={
                        `/verification/${ai.generated.topicId}`
                      }
                      className="studio-secondary-button"
                    >
                      <ClipboardCheck size={17} />
                      Open Content Review
                    </Link>

                  </>
                )}

              </section>

            </>
          )}

        </div>

      </div>

    </div>
  );
}