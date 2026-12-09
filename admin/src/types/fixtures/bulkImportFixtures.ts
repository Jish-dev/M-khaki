
import type {
  ImportPreviewRow,
  ImportDocument,
} from "../../types/bulkImport";

import type {
  ComparisonApproval,
  ComparableLesson,
  ExistingLesson,
} from "../../types/importComparison";

// ========================================
// TEST IDENTIFIERS
// ========================================

export const TOPIC_IDS = {
  ready: "507f1f77bcf86cd799439011",
  conflict: "507f1f77bcf86cd799439012",
  secondConflict: "507f1f77bcf86cd799439013",
  protected: "507f1f77bcf86cd799439014",
};

export const TEST_UPDATED_AT =
  "2026-12-09T06:00:00.000Z";

export const NEW_UPDATED_AT =
  "2026-12-09T07:00:00.000Z";

export const TEST_APPROVED_AT =
  "2026-12-09T06:10:00.000Z";

// ========================================
// PREVIEW ROW FACTORY
// ========================================

export function createPreviewRow(
  overrides: Partial<ImportPreviewRow> = {}
): ImportPreviewRow {
  return {
    row: 1,

    subjectSlug: "history",

    topicSlug: "history-1",

    topicId: TOPIC_IDS.ready,

    topicTitle: "പരീക്ഷണ പാഠം",

    subjectName: "History",

    updatedAt: TEST_UPDATED_AT,

    status: "ready",

    hasExistingContent: false,

    errors: [],

    warnings: [],

    ...overrides,
  };
}

// ========================================
// READY LESSON
// ========================================

export function createReadyRow() {
  return createPreviewRow();
}

// ========================================
// CONFLICT LESSON
// ========================================

export function createConflictRow(
  overrides: Partial<ImportPreviewRow> = {}
) {
  return createPreviewRow({
    row: 2,

    topicId: TOPIC_IDS.conflict,

    topicSlug: "history-2",

    status: "conflict",

    hasExistingContent: true,

    ...overrides,
  });
}

// ========================================
// PROTECTED LESSON
// ========================================

export function createProtectedRow() {
  return createPreviewRow({
    row: 4,

    topicId: TOPIC_IDS.protected,

    topicSlug: "history-4",

    status: "protected",

    hasExistingContent: true,

    errors: [
      "Verified or published content cannot be replaced.",
    ],
  });
}

// ========================================
// APPROVAL FACTORY
// ========================================

export function createApproval(
  row: ImportPreviewRow,
  overrides: Partial<ComparisonApproval> = {}
): ComparisonApproval {
  if (!row.topicId || !row.updatedAt) {
    throw new Error(
      "Cannot create approval without topic ID and version."
    );
  }

  return {
    row: row.row,

    topicId: row.topicId,

    expectedUpdatedAt: row.updatedAt,

    approvedAt: TEST_APPROVED_AT,

    ...overrides,
  };
}

// ========================================
// EXISTING LESSON
// ========================================

export function createExistingLesson(
  overrides: Partial<ExistingLesson> = {}
): ExistingLesson {
  return {
    topicId: TOPIC_IDS.conflict,

    topicTitle: "പരീക്ഷണ പാഠം",

    updatedAt: TEST_UPDATED_AT,

    status: "draft",

    verificationStatus: "pending",

    content:
      "# പരീക്ഷണ പാഠം\n\nനിലവിലുള്ള പഠന ഉള്ളടക്കം.",

    shortNotes: [
      "ആദ്യ കുറിപ്പ്",
      "പഴയ കുറിപ്പ്",
    ],

    keyPoints: [
      "പ്രധാന പോയിന്റ്",
    ],

    importantFacts: [
      "പരീക്ഷണ വസ്തുത",
    ],

    sources: [
      {
        title: "Temporary Test Reference",
        page: 10,
      },
    ],

    sourceType: "manual",

    ...overrides,
  };
}

// ========================================
// INCOMING LESSON
// ========================================

export function createIncomingLesson(
  overrides: Partial<ComparableLesson> = {}
): ComparableLesson {
  return {
    content:
      "# പരീക്ഷണ പാഠം\n\nപുതുക്കിയ പഠന ഉള്ളടക്കം.",

    shortNotes: [
      "ആദ്യ കുറിപ്പ്",
      "പുതിയ കുറിപ്പ്",
    ],

    keyPoints: [
      "പ്രധാന പോയിന്റ്",
      "പുതിയ പോയിന്റ്",
    ],

    importantFacts: [
      "പരീക്ഷണ വസ്തുത",
    ],

    sources: [
      {
        title: "Temporary Test Reference",
        page: 20,
      },
    ],

    sourceType: "reference",

    ...overrides,
  };
}

// ========================================
// IMPORT DOCUMENT
// ========================================

export function createImportDocument():
  ImportDocument {
  return {
    version: 1,

    lessons: [
      {
        subjectSlug: "history",

        topicSlug: "history-2",

        ...createIncomingLesson(),
      },
    ],
  };
}
