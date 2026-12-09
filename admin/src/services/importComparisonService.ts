
import {
  getAdminTopicById,
} from "./topicService";

import {
  normalizeLesson,
  normalizeIncomingLesson,
  compareLessons,
} from "../utils/importDiff";

import type {
  ImportDocument,
  ImportPreviewRow,
} from "../types/bulkImport";

import type {
  ExistingLesson,
  LessonComparison,
} from "../types/importComparison";


// ========================================
// LOAD EXISTING LESSON
// ========================================

export async function getExistingLesson(
  topicId: string,
  signal?: AbortSignal
): Promise<ExistingLesson> {
  const topic = await getAdminTopicById(
    topicId,
    signal
  );

  const lesson = normalizeLesson(topic);

  return {
    ...lesson,

    topicId: topic._id,

    topicTitle:
      topic.titleMl || topic.title,

    updatedAt: topic.updatedAt,

    status: topic.status,

    verificationStatus:
      topic.verificationStatus,
  };
}

// ========================================
// GET LESSON COMPARISON
// ========================================

export async function getImportComparison(
  document: ImportDocument,
  row: ImportPreviewRow,
  signal?: AbortSignal
): Promise<LessonComparison> {
  if (
    !row.topicId ||
    !row.updatedAt
  ) {
    throw new Error(
      "The selected row has no valid topic mapping."
    );
  }

  if (row.status !== "conflict") {
    throw new Error(
      "Only existing draft conflicts can be reviewed for replacement."
    );
  }

  if (
    !Number.isInteger(row.row) ||
    row.row < 1 ||
    row.row > document.lessons.length
  ) {
    throw new Error(
      "Invalid import row number."
    );
  }

  const existing =
    await getExistingLesson(
      row.topicId,
      signal
    );

  // ======================================
  // STALE PREVIEW PROTECTION
  // ======================================

  const existingTime =
    Date.parse(existing.updatedAt);

  const previewTime =
    Date.parse(row.updatedAt);

  if (
    !Number.isFinite(existingTime) ||
    !Number.isFinite(previewTime) ||
    existingTime !== previewTime
  ) {
    throw new Error(
      "This lesson has changed since the import preview. Revalidate the file before continuing."
    );
  }

  if (
    existing.topicId !== row.topicId
  ) {
    throw new Error(
      "Topic mapping mismatch."
    );
  }

  // ======================================
  // PROTECTED CONTENT
  // ======================================

  if (
    existing.status !== "draft" ||
    existing.verificationStatus ===
      "verified"
  ) {
    throw new Error(
      "Published or verified lessons cannot be replaced."
    );
  }

  // ======================================
  // INCOMING CONTENT
  // ======================================

  const incoming = normalizeIncomingLesson(
  document.lessons[row.row - 1]
);

  return compareLessons(
    existing,
    incoming
  );
}
