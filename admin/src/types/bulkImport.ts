
export const MAX_IMPORT_BYTES = 1024 * 1024;
export const MAX_IMPORT_LESSONS = 50;

export type ImportMode = "skip" | "replace";

export type ImportStep =
  | "upload"
  | "preview"
  | "results";

export type ImportPreviewStatus =
  | "ready"
  | "conflict"
  | "invalid"
  | "duplicate"
  | "protected";

export type ImportResultStatus =
  | "imported"
  | "skipped"
  | "failed";

export interface ImportDocument {
  version: 1;
  lessons: unknown[];
}

export interface ImportFileDetails {
  name: string;
  size: number;
  lessonCount: number;
}

export interface ImportPreviewRow {
  row: number;
  subjectSlug: string;
  topicSlug: string;

  topicId?: string;
  topicTitle?: string;
  subjectName?: string;
  updatedAt?: string;

  status: ImportPreviewStatus;

  hasExistingContent: boolean;

  errors: string[];
  warnings: string[];
}

export interface ImportPreviewSummary {
  total: number;
  ready: number;
  conflicts: number;
  invalid: number;
  duplicates: number;
  protected: number;
}

export interface ImportPreviewData {
  rows: ImportPreviewRow[];
  summary: ImportPreviewSummary;
}

export interface SelectedImportRow {
  row: number;
  topicId: string;
  expectedUpdatedAt: string;
}

export interface ImportExecutePayload {
  document: ImportDocument;
  mode: ImportMode;
  selectedRows: SelectedImportRow[];
  confirmReplace: boolean;
}

export interface ImportResultRow {
  row: number;
  subjectSlug: string;
  topicSlug: string;
  topicId?: string;
  status: ImportResultStatus;
  message: string;
}

export interface ImportResultData {
  rows: ImportResultRow[];

  summary: {
    total: number;
    imported: number;
    skipped: number;
    failed: number;
  };
}

export interface ImportResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const IMPORT_STATUS_LABELS:
  Record<ImportPreviewStatus, string> = {
    ready: "Ready",
    conflict: "Existing Draft",
    invalid: "Invalid",
    duplicate: "Duplicate",
    protected: "Protected",
  };

export function isImportableRow(
  row: ImportPreviewRow,
  mode: ImportMode
): boolean {
  return (
    Boolean(row.topicId && row.updatedAt) &&
    (
      row.status === "ready" ||
      (
        row.status === "conflict" &&
        mode === "replace"
      )
    )
  );
}
