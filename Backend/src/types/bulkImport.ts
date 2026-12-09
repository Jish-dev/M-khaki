
export type ImportMode =
  | "skip"
  | "replace";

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

export interface ImportSource {
  title: string;
  url?: string;
  page?: number;
}

export interface ImportLesson {
  subjectSlug: string;
  topicSlug: string;

  content: string;

  shortNotes: string[];
  keyPoints: string[];
  importantFacts: string[];

  sources: ImportSource[];

  sourceType:
    | "manual"
    | "ai-generated"
    | "official"
    | "reference";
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

export interface ImportPreview {
  rows: ImportPreviewRow[];
  summary: ImportPreviewSummary;
}

export interface ImportResultRow {
  row: number;

  subjectSlug: string;
  topicSlug: string;

  topicId?: string;

  status: ImportResultStatus;
  message: string;
}

export interface ImportResult {
  rows: ImportResultRow[];

  summary: {
    total: number;
    imported: number;
    skipped: number;
    failed: number;
  };
}
