import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  MAX_IMPORT_BYTES,
  MAX_IMPORT_LESSONS,
  isImportableRow,
} from "../types/bulkImport";

import type {
  ImportDocument,
  ImportFileDetails,
  ImportMode,
  ImportStep,
  ImportPreviewData,
  ImportResultData,
  SelectedImportRow,
} from "../types/bulkImport";

import {
  downloadImportTemplate,
  previewBulkImport,
  executeBulkImport,
  downloadImportReport,
} from "../services/bulkImportService";

import {
  getApiError,
} from "../services/api";

import useImportApprovals from
  "./useImportApprovals";
  
export default function useBulkImport() {
  const [step, setStep] =
    useState<ImportStep>("upload");

  const [document, setDocument] =
    useState<ImportDocument | null>(null);

  const [fileDetails, setFileDetails] =
    useState<ImportFileDetails | null>(null);

  const [mode, setMode] =
    useState<ImportMode>("skip");

  const [preview, setPreview] =
    useState<ImportPreviewData | null>(null);

  const [result, setResult] =
    useState<ImportResultData | null>(null);

  const [selectedRows, setSelectedRows] =
    useState<number[]>([]);

  const [reading, setReading] =
    useState(false);

  const [previewing, setPreviewing] =
    useState(false);

  const [importing, setImporting] =
    useState(false);

  const [downloading, setDownloading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [executionUncertain, setExecutionUncertain] =
    useState(false);

  const mountedRef = useRef(true);

  const lockRef = useRef(false);

  const previewController =
    useRef<AbortController | null>(null);

  const busy =
    reading ||
    previewing ||
    importing;

  // ======================================
  // COMPONENT LIFECYCLE
  // ======================================

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      previewController.current?.abort();
    };
  }, []);

  // ======================================
  // UNSAVED WORK PROTECTION
  // ======================================

  const hasUnsavedWork =
    Boolean(document) &&
    step !== "results";

  useEffect(() => {
    if (!hasUnsavedWork && !importing) {
      return;
    }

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

    return () => {
      window.removeEventListener(
        "beforeunload",
        handleBeforeUnload
      );
    };
  }, [hasUnsavedWork, importing]);

  // ======================================
  // DERIVED SELECTION STATE
  // ======================================

  const eligibleRows = useMemo(() => {
    return (
      preview?.rows.filter(
        (row) => isImportableRow(row, mode)
      ) ?? []
    );
  }, [preview, mode]);

  const selectedPreviewRows =
    useMemo(() => {
      return eligibleRows.filter(
        (row) =>
          selectedRows.includes(row.row)
      );
    }, [eligibleRows, selectedRows]);

  const selectedCount =
    selectedPreviewRows.length;

  const selectedConflictCount =
    selectedPreviewRows.filter(
      (row) => row.status === "conflict"
    ).length;

  const allSelected =
    eligibleRows.length > 0 &&
    eligibleRows.every(
      (row) =>
        selectedRows.includes(row.row)
    );

  const approval = useImportApprovals({
    document,
    preview,
    mode,
    selectedRows,
    busy,
    executionUncertain,
  });

  const canImport =
    Boolean(document && preview) &&
    selectedCount > 0 &&
    !busy &&
    !executionUncertain &&
    step === "preview" &&
    approval.allApproved;

  // ======================================
  // ERROR HELPER
  // ======================================

  function resolveError(
    error: unknown,
    fallback: string
  ) {
    const message = getApiError(
      error,
      fallback
    );

    if (
      message === fallback &&
      error instanceof Error
    ) {
      return error.message;
    }

    return message;
  }

  // ======================================
  // CLEAR IMPORT STATE
  // ======================================

  function clearImportState() {
    approval.clearApprovals();
    setDocument(null);
    setFileDetails(null);
    setPreview(null);
    setResult(null);
    setSelectedRows([]);
    setError("");
    setNotice("");
    setExecutionUncertain(false);
    setStep("upload");
  }

  // ======================================
  // READ JSON FILE
  // ======================================

  async function selectFile(file: File) {
    if (lockRef.current) return;

    if (
      document &&
      step !== "results" &&
      !window.confirm(
        "Replace the current import file?"
      )
    ) {
      return;
    }

    lockRef.current = true;

    clearImportState();
    setReading(true);

    try {
      if (
        !file.name.toLowerCase().endsWith(".json")
      ) {
        throw new Error(
          "Only JSON files are supported."
        );
      }

      if (file.size === 0) {
        throw new Error(
          "The selected file is empty."
        );
      }

      if (file.size > MAX_IMPORT_BYTES) {
        throw new Error(
          "File exceeds the 1 MB size limit."
        );
      }

      const text = await file.text();

      let parsed: unknown;

      try {
        parsed = JSON.parse(
          text.replace(/^\uFEFF/, "")
        );
      } catch {
        throw new Error(
          "Invalid JSON syntax. Check the file format."
        );
      }

      if (
        !parsed ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
      ) {
        throw new Error(
          "The JSON file must contain an import document."
        );
      }

      const record =
        parsed as Record<string, unknown>;

      if (record.version !== 1) {
        throw new Error(
          "Unsupported import version. Expected version 1."
        );
      }

      if (
        !Array.isArray(record.lessons) ||
        record.lessons.length === 0
      ) {
        throw new Error(
          "The file must contain at least one lesson."
        );
      }

      if (
        record.lessons.length >
        MAX_IMPORT_LESSONS
      ) {
        throw new Error(
          "A maximum of 50 lessons is allowed per import."
        );
      }

      if (
        Object.keys(record).some(
          (key) =>
            !["version", "lessons"].includes(key)
        )
      ) {
        throw new Error(
          "Unexpected fields in the import document."
        );
      }

      const importDocument: ImportDocument = {
        version: 1,
        lessons: record.lessons,
      };

      if (!mountedRef.current) return;

      setDocument(importDocument);

      setFileDetails({
        name: file.name,
        size: file.size,
        lessonCount:
          importDocument.lessons.length,
      });

      setNotice(
        "File loaded successfully. Validate it before importing."
      );
    } catch (error) {
      if (!mountedRef.current) return;

      setError(
        resolveError(
          error,
          "Unable to read the JSON file."
        )
      );
    } finally {
      lockRef.current = false;

      if (mountedRef.current) {
        setReading(false);
      }
    }
  }

  // ======================================
  // GENERATE PREVIEW
  // ======================================

  async function generatePreview() {
    if (
      !document ||
      lockRef.current
    ) {
      return;
    }

    lockRef.current = true;

    approval.clearApprovals();
    setPreviewing(true);
    setError("");
    setNotice("");
    setPreview(null);
    setSelectedRows([]);
    setResult(null);

    previewController.current?.abort();

    const controller =
      new AbortController();

    previewController.current = controller;

    try {
      const data = await previewBulkImport(
        document,
        controller.signal
      );

      if (
        !mountedRef.current ||
        controller.signal.aborted
      ) {
        return;
      }

      setPreview(data);

      // Select ready rows automatically.
      // Existing drafts require manual selection.

      setSelectedRows(
        data.rows
          .filter(
            (row) =>
              row.status === "ready" &&
              isImportableRow(row, "skip")
          )
          .map((row) => row.row)
      );

      setExecutionUncertain(false);
      setStep("preview");

      setNotice(
        "Validation completed. Review the selected lessons."
      );
    } catch (error) {
      if (
        !mountedRef.current ||
        controller.signal.aborted
      ) {
        return;
      }

      setStep("upload");

      setError(
        resolveError(
          error,
          "Unable to generate import preview."
        )
      );
    } finally {
      lockRef.current = false;

      if (mountedRef.current) {
        setPreviewing(false);
      }
    }
  }

  // ======================================
  // IMPORT MODE
  // ======================================

  function updateMode(nextMode: ImportMode) {
    if (lockRef.current || nextMode === mode) return;

    approval.clearApprovals();

    setMode(nextMode);
    setError("");

    if (nextMode === "skip") {
      setSelectedRows((current) =>
        current.filter((rowNumber) =>
          preview?.rows.some(
            (row) =>
              row.row === rowNumber &&
              row.status === "ready"
          )
        )
      );
    }
  }

  // ======================================
  // ROW SELECTION
  // ======================================

  function toggleRow(rowNumber: number) {
    if (lockRef.current) return;

    const row = preview?.rows.find(
      (item) => item.row === rowNumber
    );

    if (
      !row ||
      !isImportableRow(row, mode)
    ) {
      return;
    }

    setSelectedRows((current) =>
      current.includes(rowNumber)
        ? current.filter(
            (value) => value !== rowNumber
          )
        : [...current, rowNumber]
    );
  }

  function toggleAllRows() {
    if (lockRef.current) return;

    setSelectedRows(
      allSelected
        ? []
        : eligibleRows.map(
            (row) => row.row
          )
    );
  }

  function clearSelection() {
    if (lockRef.current) return;

    setSelectedRows([]);
  }

  // ======================================
  // EXECUTE IMPORT
  // ======================================

  async function runImport() {
    if (
      !document ||
      !preview ||
      step !== "preview" ||
      lockRef.current
    ) {
      return;
    }

    try {
      approval.assertCanExecute();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Conflict review is incomplete."
      );
      return;
    }

    if (!canImport) return;

    const confirmation =
      selectedConflictCount > 0
        ? `Import ${selectedCount} lessons and replace ${selectedConflictCount} existing drafts? Replaced content cannot be recovered automatically.`
        : `Import ${selectedCount} lessons as drafts?`;

    if (!window.confirm(confirmation)) {
      return;
    }

    const rows: SelectedImportRow[] =
      selectedPreviewRows.map((row) => ({
        row: row.row,
        topicId: row.topicId!,
        expectedUpdatedAt: row.updatedAt!,
      }));

    lockRef.current = true;

    setImporting(true);
    setError("");
    setNotice("");

    try {
      const data = await executeBulkImport({
        document,
        mode,
        selectedRows: rows,
        confirmReplace:
          mode === "replace",
      });

      if (!mountedRef.current) return;

      approval.clearApprovals();
      setResult(data);
      setStep("results");

      setNotice(
        `${data.summary.imported} imported, ${data.summary.skipped} skipped, ${data.summary.failed} failed.`
      );
    } catch (error) {
      if (!mountedRef.current) return;

      // A network failure does not prove
      // that the backend made no changes.

      approval.clearApprovals();
      setExecutionUncertain(true);

      setError(
        resolveError(
          error,
          "Unable to confirm import results."
        ) +
          " Some lessons may already have been imported. Refresh the preview before retrying."
      );
    } finally {
      lockRef.current = false;

      if (mountedRef.current) {
        setImporting(false);
      }
    }
  }

  // ======================================
  // DOWNLOAD TEMPLATE
  // ======================================

  async function downloadTemplate() {
    if (downloading) return;

    setDownloading(true);
    setError("");

    try {
      await downloadImportTemplate();
    } catch (error) {
      if (mountedRef.current) {
        setError(
          resolveError(
            error,
            "Unable to download the template."
          )
        );
      }
    } finally {
      if (mountedRef.current) {
        setDownloading(false);
      }
    }
  }

  // ======================================
  // DOWNLOAD REPORT
  // ======================================

  function downloadReport() {
    if (!result) return;

    downloadImportReport(
      result,
      fileDetails?.name ?? "import.json"
    );
  }

  // ======================================
  // RESET / BACK
  // ======================================

  function backToUpload() {
    if (lockRef.current) return;

    approval.clearApprovals();

    setPreview(null);
    setSelectedRows([]);
    setError("");
    setNotice("");
    setStep("upload");
  }

  function reset() {
    if (lockRef.current) return;

    if (
      hasUnsavedWork &&
      !window.confirm(
        "Discard the current import session?"
      )
    ) {
      return;
    }

    clearImportState();
    setMode("skip");
  }

  return {
    step,
    document,
    fileDetails,
    mode,
    preview,
    result,
    selectedRows,

    reading,
    previewing,
    importing,
    downloading,
    busy,

    error,
    notice,
    hasUnsavedWork,
    executionUncertain,

    eligibleRows,
    selectedCount,
    selectedConflictCount,
    allSelected,
    canImport,

    comparisonApprovals: approval.approvals,
    approvalSummary: approval.summary,
    reviewToken: approval.reviewToken,
    approveReplacement: approval.approveReplacement,
    revokeApproval: approval.revokeApproval,
    clearApprovals: approval.clearApprovals,

    selectFile,
    generatePreview,
    updateMode,
    toggleRow,
    toggleAllRows,
    clearSelection,
    runImport,
    downloadTemplate,
    downloadReport,
    backToUpload,
    reset,
  };
}
