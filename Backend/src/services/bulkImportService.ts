
import Subject from "../models/Subject.js";
import Topic from "../models/Topic.js";

import {
  importLessonSchema,
  type ImportDocument,
  type ImportExecuteInput,
} from "../validators/bulkImportValidator.js";

import type {
  ImportLesson,
  ImportPreview,
  ImportPreviewRow,
  ImportResult,
  ImportResultRow,
} from "../types/bulkImport.js";

// ========================================
// INTERNAL TYPES
// ========================================

interface ParsedRow {
  row: number;

  subjectSlug: string;
  topicSlug: string;

  lesson?: ImportLesson;

  errors: string[];
}

interface PreparedImport {
  preview: ImportPreview;

  lessons: Map<number, ImportLesson>;
}

// ========================================
// HELPERS
// ========================================

function readSlug(
  value: unknown,
  field: string
): string {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return "";
  }

  const record =
    value as Record<string, unknown>;

  const slug = record[field];

  return typeof slug === "string"
    ? slug.trim().slice(0, 200)
    : "";
}

function mappingKey(
  subjectSlug: string,
  topicSlug: string
) {
  return `${subjectSlug}:${topicSlug}`;
}

function hasText(
  value: unknown
): boolean {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

function hasItems(
  value: unknown
): boolean {
  return (
    Array.isArray(value) &&
    value.length > 0
  );
}

// ========================================
// PARSE DOCUMENT
// ========================================

function parseDocument(
  document: ImportDocument
): ParsedRow[] {
  return document.lessons.map(
    (rawLesson, index) => {
      const parsed =
        importLessonSchema.safeParse(
          rawLesson
        );

      if (!parsed.success) {
        return {
          row: index + 1,

          subjectSlug: readSlug(
            rawLesson,
            "subjectSlug"
          ),

          topicSlug: readSlug(
            rawLesson,
            "topicSlug"
          ),

          errors: parsed.error.issues.map(
            (issue) =>
              `${issue.path.join(".") || "lesson"}: ${issue.message}`
          ),
        };
      }

      return {
        row: index + 1,

        subjectSlug:
          parsed.data.subjectSlug,

        topicSlug:
          parsed.data.topicSlug,

        lesson: parsed.data,

        errors: [],
      };
    }
  );
}

// ========================================
// PREPARE IMPORT
// ========================================

async function prepareImport(
  document: ImportDocument
): Promise<PreparedImport> {
  const parsedRows =
    parseDocument(document);

  const lessons =
    new Map<number, ImportLesson>();

  // Detect duplicate topic mappings.

  const mappingCounts =
    new Map<string, number>();

  for (const item of parsedRows) {
    if (
      !item.subjectSlug ||
      !item.topicSlug
    ) {
      continue;
    }

    const key = mappingKey(
      item.subjectSlug,
      item.topicSlug
    );

    mappingCounts.set(
      key,
      (mappingCounts.get(key) ?? 0) + 1
    );
  }

  // Load subjects in one query.

  const subjectSlugs = [
    ...new Set(
      parsedRows
        .filter((item) => item.lesson)
        .map((item) => item.subjectSlug)
    ),
  ];

  const subjects = await Subject.find({
    slug: {
      $in: subjectSlugs,
    },
  })
    .select("_id name nameMl slug isActive")
    .lean();

  const subjectMap = new Map(
    subjects.map((subject) => [
      subject.slug,
      subject,
    ])
  );

  // Load only matching topic pairs.

  const topicQueries =
    parsedRows.flatMap((item) => {
      if (!item.lesson) return [];

      const subject = subjectMap.get(
        item.subjectSlug
      );

      if (!subject) return [];

      return [
        {
          subject: subject._id,
          slug: item.topicSlug,
        },
      ];
    });

  const topics =
    topicQueries.length > 0
      ? await Topic.find({
          $or: topicQueries,
        })
          .select(
            "_id subject slug title titleMl " +
              "content shortNotes keyPoints " +
              "importantFacts sources status " +
              "verificationStatus updatedAt"
          )
          .lean()
      : [];

  const topicMap = new Map(
    topics.map((topic) => [
      `${String(topic.subject)}:${topic.slug}`,
      topic,
    ])
  );

  // ======================================
  // BUILD PREVIEW ROWS
  // ======================================

  const rows: ImportPreviewRow[] =
    parsedRows.map((item) => {
      const base: ImportPreviewRow = {
        row: item.row,

        subjectSlug: item.subjectSlug,
        topicSlug: item.topicSlug,

        status: "invalid",

        hasExistingContent: false,

        errors: [...item.errors],
        warnings: [],
      };

      if (!item.lesson) {
        return base;
      }

      const key = mappingKey(
        item.subjectSlug,
        item.topicSlug
      );

      if (
        (mappingCounts.get(key) ?? 0) > 1
      ) {
        return {
          ...base,

          status: "duplicate",

          errors: [
            "Multiple lessons target the same topic.",
          ],
        };
      }

      const subject = subjectMap.get(
        item.subjectSlug
      );

      if (!subject) {
        return {
          ...base,

          errors: [
            "Subject slug does not exist.",
          ],
        };
      }

      if (!subject.isActive) {
        return {
          ...base,

          errors: [
            "The related subject is inactive.",
          ],
        };
      }

      const topic = topicMap.get(
        `${String(subject._id)}:${item.topicSlug}`
      );

      if (!topic) {
        return {
          ...base,

          subjectName: subject.name,

          errors: [
            "Topic slug was not found under this subject.",
          ],
        };
      }

      const hasExistingContent =
        hasText(topic.content) ||
        hasItems(topic.shortNotes) ||
        hasItems(topic.keyPoints) ||
        hasItems(topic.importantFacts) ||
        hasItems(topic.sources);

      const mapped: ImportPreviewRow = {
        ...base,

        topicId: String(topic._id),

        topicTitle:
          topic.titleMl || topic.title,

        subjectName: subject.name,

        updatedAt:
          topic.updatedAt.toISOString(),

        hasExistingContent,
      };

      // Protect published and verified content.

      if (
        topic.status === "published" ||
        topic.verificationStatus === "verified"
      ) {
        return {
          ...mapped,

          status: "protected",

          errors: [
            "Published or verified lessons cannot be replaced through bulk import.",
          ],
        };
      }

      const warnings: string[] = [];

      if (
        item.lesson.shortNotes.length === 0
      ) {
        warnings.push(
          "Short notes are missing."
        );
      }

      if (
        item.lesson.keyPoints.length === 0
      ) {
        warnings.push(
          "Key points are missing."
        );
      }

      if (
        item.lesson.importantFacts.length === 0
      ) {
        warnings.push(
          "Important facts are missing."
        );
      }

      warnings.push(
        "Imported references and lesson accuracy require manual verification."
      );

      lessons.set(
        item.row,
        item.lesson
      );

      if (hasExistingContent) {
        return {
          ...mapped,

          status: "conflict",

          warnings: [
            ...warnings,
            "Existing draft content will be replaced only in replace mode.",
          ],
        };
      }

      return {
        ...mapped,

        status: "ready",

        warnings,
      };
    });

  return {
    lessons,

    preview: {
      rows,

      summary: {
        total: rows.length,

        ready: rows.filter(
          (row) => row.status === "ready"
        ).length,

        conflicts: rows.filter(
          (row) => row.status === "conflict"
        ).length,

        invalid: rows.filter(
          (row) => row.status === "invalid"
        ).length,

        duplicates: rows.filter(
          (row) => row.status === "duplicate"
        ).length,

        protected: rows.filter(
          (row) => row.status === "protected"
        ).length,
      },
    },
  };
}

// ========================================
// PUBLIC PREVIEW SERVICE
// ========================================

export async function previewBulkImport(
  document: ImportDocument
): Promise<ImportPreview> {
  const prepared =
    await prepareImport(document);

  return prepared.preview;
}

// ========================================
// EXECUTE IMPORT
// ========================================

export async function executeBulkImport(
  input: ImportExecuteInput
): Promise<ImportResult> {
  // Never trust frontend preview results.
  // Revalidate the entire document.

  const prepared =
    await prepareImport(input.document);

  const previewMap = new Map(
    prepared.preview.rows.map((row) => [
      row.row,
      row,
    ])
  );

  const selectedMap = new Map(
    input.selectedRows.map((item) => [
      item.row,
      item,
    ])
  );

  const results: ImportResultRow[] = [];

  // Process sequentially for predictable
  // database load and per-row reporting.

  for (const row of prepared.preview.rows) {
    const base = {
      row: row.row,

      subjectSlug: row.subjectSlug,
      topicSlug: row.topicSlug,

      topicId: row.topicId,
    };

    const selected = selectedMap.get(
      row.row
    );

    if (!selected) {
      results.push({
        ...base,

        status: "skipped",

        message:
          "Row was not selected for import.",
      });

      continue;
    }

    if (
      row.status === "invalid" ||
      row.status === "duplicate" ||
      row.status === "protected"
    ) {
      results.push({
        ...base,

        status: "failed",

        message:
          row.errors.join(" ") ||
          "Row is not eligible for import.",
      });

      continue;
    }

    if (
      row.status === "conflict" &&
      input.mode === "skip"
    ) {
      results.push({
        ...base,

        status: "skipped",

        message:
          "Existing lesson content was preserved.",
      });

      continue;
    }

    const lesson = prepared.lessons.get(
      row.row
    );

    if (
      !lesson ||
      !row.topicId ||
      !row.updatedAt
    ) {
      results.push({
        ...base,

        status: "failed",

        message:
          "Topic mapping is unavailable.",
      });

      continue;
    }

    // Detect changes since the user's preview.

    if (
      selected.topicId.toLowerCase() !==
        row.topicId.toLowerCase() ||
      new Date(
        selected.expectedUpdatedAt
      ).getTime() !==
        new Date(row.updatedAt).getTime()
    ) {
      results.push({
        ...base,

        status: "failed",

        message:
          "Topic changed after preview. Refresh the preview and retry.",
      });

      continue;
    }

    try {
      // Recheck the active subject.

      const subject = await Subject.findOne({
        slug: lesson.subjectSlug,
        isActive: true,
      })
        .select("_id")
        .lean();

      if (!subject) {
        results.push({
          ...base,

          status: "failed",

          message:
            "The related subject is no longer active.",
        });

        continue;
      }

      // Atomic update of this topic.
      // Protect against concurrent topic edits.

      const updated =
        await Topic.findOneAndUpdate(
          {
            _id: row.topicId,

            subject: subject._id,

            slug: lesson.topicSlug,

            updatedAt: new Date(
              selected.expectedUpdatedAt
            ),

            status: "draft",

            verificationStatus: {
              $ne: "verified",
            },
          },

          {
            $set: {
              content: lesson.content,

              shortNotes:
                lesson.shortNotes,

              keyPoints:
                lesson.keyPoints,

              importantFacts:
                lesson.importantFacts,

              sources: lesson.sources,

              sourceType:
                lesson.sourceType,

              status: "draft",

              verificationStatus:
                "pending",
            },
          },

          {
            returnDocument: "after",

            runValidators: true,
          }
        )
          .select("_id")
          .lean();

      if (!updated) {
        results.push({
          ...base,

          status: "failed",

          message:
            "Topic changed or became protected during import.",
        });

        continue;
      }

      results.push({
        ...base,

        status: "imported",

        message:
          "Lesson imported as draft. Verification required.",
      });
    } catch (error) {
      console.error(
        `[Bulk Import] Row ${row.row} failed`,
        error instanceof Error
          ? error.name
          : "Unknown error"
      );

      results.push({
        ...base,

        status: "failed",

        message:
          "Database update failed for this lesson.",
      });
    }
  }

  // Handle selected row numbers that
  // do not exist in the document.

  for (const selected of input.selectedRows) {
    if (!previewMap.has(selected.row)) {
      results.push({
        row: selected.row,

        subjectSlug: "",
        topicSlug: "",

        status: "failed",

        message:
          "Selected row does not exist.",
      });
    }
  }

  return {
    rows: results,

    summary: {
      total: results.length,

      imported: results.filter(
        (row) => row.status === "imported"
      ).length,

      skipped: results.filter(
        (row) => row.status === "skipped"
      ).length,

      failed: results.filter(
        (row) => row.status === "failed"
      ).length,
    },
  };
}
