import { useEffect } from "react";

import { useBlocker } from "react-router-dom";

import {
  FileJson,
  Download,
  LoaderCircle,
  CloudUpload,
  ScanSearch,
  Database,
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

import useBulkImport from "../hooks/useBulkImport";

import ImportUpload from
  "../components/bulk-import/ImportUpload";

import ImportPreview from
  "../components/bulk-import/ImportPreview";

import ImportResults from
  "../components/bulk-import/ImportResults";

export default function BulkImport() {
  const importer = useBulkImport();

  // ======================================
  // ROUTE NAVIGATION PROTECTION
  // ======================================

  const blocker = useBlocker(
    ({
      currentLocation,
      nextLocation,
    }) =>
      (
        importer.hasUnsavedWork ||
        importer.busy
      ) &&
      (
        currentLocation.pathname !==
          nextLocation.pathname ||
        currentLocation.search !==
          nextLocation.search
      )
  );

  useEffect(() => {
    if (blocker.state !== "blocked") {
      return;
    }

    if (importer.importing) {
      window.alert(
        "An import is currently running. Wait until processing finishes."
      );

      blocker.reset();
      return;
    }

    if (
      window.confirm(
        "Leave the current import session? Unsaved import selections will be lost."
      )
    ) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [blocker, importer.importing]);

  // ======================================
  // PROGRESS STEPS
  // ======================================

  const activeStep =
    importer.importing
      ? 2
      : importer.step === "results"
        ? 3
        : importer.step === "preview"
          ? 1
          : 0;

  const steps = [
    {
      label: "Upload",
      description: "Select JSON file",
      icon: CloudUpload,
    },
    {
      label: "Validate",
      description: "Review lessons",
      icon: ScanSearch,
    },
    {
      label: "Import",
      description: "Save drafts",
      icon: Database,
    },
    {
      label: "Results",
      description: "Import report",
      icon: ClipboardCheck,
    },
  ];

  return (
    <main className="flex min-w-0 flex-col gap-6 text-cream">

      {/* ==================================
          PAGE HEADER
      ================================== */}

      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

        <div className="flex min-w-0 items-start gap-4">

          <div className="grid size-14 shrink-0 place-items-center rounded-2xl border border-khaki/15 bg-military text-khaki">

            <FileJson size={27} />

          </div>

          <div className="min-w-0">

            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-khaki">
              Content Management
            </p>

            <h1 className="mt-2 font-heading text-4xl font-bold md:text-5xl">
              Bulk Import
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-muted">
              Import, validate and manage structured
              Malayalam learning content.
            </p>

          </div>

        </div>

        <button
          type="button"
          disabled={
            importer.downloading ||
            importer.busy
          }
          onClick={importer.downloadTemplate}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-khaki/20 bg-panel px-4 py-3 text-sm font-medium text-khaki transition hover:bg-military disabled:cursor-not-allowed disabled:opacity-50"
        >

          {importer.downloading ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <Download size={17} />
          )}

          Download Template

        </button>

      </header>

      {/* ==================================
          WORKFLOW STEPPER
      ================================== */}

      <section className="rounded-2xl border border-khaki/10 bg-panel p-4 sm:p-6">

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

          {steps.map((step, index) => {
            const Icon = step.icon;

            const active =
              index === activeStep;

            const completed =
              index < activeStep;

            return (
              <div
                key={step.label}
                className={
                  "flex min-w-0 items-center gap-3 rounded-xl border p-3 sm:p-4 " +
                  (
                    active
                      ? "border-khaki/30 bg-military/50"
                      : "border-khaki/10 bg-olive/40"
                  )
                }
              >

                <div
                  className={
                    "grid size-10 shrink-0 place-items-center rounded-xl " +
                    (
                      active
                        ? "bg-khaki text-olive"
                        : completed
                          ? "bg-military text-[#A7C799]"
                          : "bg-panel text-muted"
                    )
                  }
                >

                  {completed ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <Icon size={20} />
                  )}

                </div>

                <div className="min-w-0">

                  <p
                    className={
                      "text-[10px] font-semibold uppercase tracking-wider " +
                      (
                        active
                          ? "text-khaki"
                          : "text-muted"
                      )
                    }
                  >
                    Step {index + 1}
                  </p>

                  <h2 className="mt-0.5 font-heading text-xl font-bold">
                    {step.label}
                  </h2>

                  <p className="mt-1 hidden text-[11px] text-muted sm:block">
                    {step.description}
                  </p>

                </div>

              </div>
            );
          })}

        </div>

      </section>

      {/* ==================================
          NOTIFICATIONS
      ================================== */}

      {importer.error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm leading-relaxed text-red-300"
        >

          <AlertTriangle
            size={19}
            className="mt-0.5 shrink-0"
          />

          {importer.error}

        </div>
      )}

      {importer.notice && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-khaki/15 bg-military/30 p-4 text-xs leading-relaxed text-cream"
        >

          <CheckCircle2
            size={18}
            className="shrink-0 text-khaki"
          />

          {importer.notice}

        </div>
      )}

      {/* ==================================
          LOADING WORKSPACE
      ================================== */}

      {importer.previewing ? (
        <section className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-khaki/10 bg-panel p-6 text-center">

          <LoaderCircle
            size={40}
            className="animate-spin text-khaki"
          />

          <h2 className="mt-5 font-heading text-3xl font-bold">
            Validating Import File
          </h2>

          <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted">
            Checking lesson structure, subject
            mappings, existing content and
            duplicate topics.
          </p>

        </section>
      ) : (
        <>

          {/* UPLOAD STEP */}

          {importer.step === "upload" && (
            <ImportUpload
              file={importer.fileDetails}
              mode={importer.mode}
              reading={importer.reading}
              previewing={importer.previewing}
              disabled={importer.busy}
              onFileSelect={importer.selectFile}
              onModeChange={importer.updateMode}
              onPreview={importer.generatePreview}
              onRemove={importer.reset}
            />
          )}

          {/* PREVIEW STEP */}

          {importer.step === "preview" &&
            importer.preview &&
            importer.document && (
              <ImportPreview
                document={importer.document}
                preview={importer.preview}
                mode={importer.mode}
                selectedRows={importer.selectedRows}
                selectedCount={importer.selectedCount}
                selectedConflictCount={
                  importer.selectedConflictCount
                }
                eligibleCount={
                  importer.eligibleRows.length
                }
                allSelected={importer.allSelected}
                canImport={importer.canImport}
                importing={importer.importing}
                busy={importer.busy}
                executionUncertain={
                  importer.executionUncertain
                }
                comparisonApprovals={
                  importer.comparisonApprovals
                }
                reviewToken={importer.reviewToken}
                onApproveReplacement={
                  importer.approveReplacement
                }
                onRevokeApproval={
                  importer.revokeApproval
                }
                onModeChange={importer.updateMode}
                onToggleRow={importer.toggleRow}
                onToggleAll={importer.toggleAllRows}
                onClearSelection={
                  importer.clearSelection
                }
                onRefresh={importer.generatePreview}
                onBack={importer.backToUpload}
                onImport={importer.runImport}
              />
            )}

          {/* RESULTS STEP */}

          {importer.step === "results" &&
            importer.result && (
              <ImportResults
                result={importer.result}
                onDownload={importer.downloadReport}
                onNewImport={importer.reset}
              />
            )}

        </>
      )}

      {/* ==================================
          VERIFICATION FOOTER
      ================================== */}

      <div className="flex items-start gap-3 rounded-xl border border-khaki/10 bg-panel p-4">

        <ShieldCheck
          size={20}
          className="shrink-0 text-khaki"
        />

        <p className="text-xs leading-relaxed text-muted">
          Bulk import does not publish learning content.
          Every imported lesson must pass the existing
          content verification and publishing workflow.
        </p>

      </div>

      {/* ==================================
          IMPORT PROCESSING OVERLAY
      ================================== */}

      {importer.importing && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm"
        >

          <div className="w-full max-w-sm rounded-2xl border border-khaki/20 bg-panel p-8 text-center shadow-2xl">

            <div className="mx-auto grid size-20 place-items-center rounded-2xl bg-military">

              <LoaderCircle
                size={36}
                className="animate-spin text-khaki"
              />

            </div>

            <h2 className="mt-6 font-heading text-3xl font-bold">
              Importing Lessons
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              Processing {importer.selectedCount} selected
              lessons and saving them as drafts.
            </p>

            <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-olive">

              <div className="h-full w-1/2 animate-pulse rounded-full bg-khaki" />

            </div>

            <p className="mt-5 text-xs leading-relaxed text-amber-200">
              Please do not close or refresh this page.
            </p>

          </div>

        </div>
      )}

    </main>
  );
}
