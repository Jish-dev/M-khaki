
import {
  diffLines,
  diffArrays,
} from "diff";

import type {
  ComparableLesson,
  ExistingLesson,
  ComparisonSource,
  DiffSegment,
  SectionComparison,
  LessonComparison,
  ComparisonTab,
} from "../types/importComparison";

interface RawChange {
  value: string;
  added?: boolean;
  removed?: boolean;
  count?: number;
}

// ========================================
// NORMALIZATION
// ========================================

function normalizeText(value: string) {
  return value.replace(/\r\n/g, "\n");
}

function readString(value: unknown): string {
  return typeof value === "string"
    ? normalizeText(value)
    : "";
}

function readStringArray(
  value: unknown
): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (item): item is string =>
        typeof item === "string"
    )
    .map(normalizeText);
}

function readSources(
  value: unknown
): ComparisonSource[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    if (
      !item ||
      typeof item !== "object" ||
      typeof item.title !== "string"
    ) {
      return [];
    }

    const source: ComparisonSource = {
      title: item.title,
    };

    if (typeof item.url === "string") {
      source.url = item.url;
    }

    if (typeof item.page === "number") {
      source.page = item.page;
    }

    return [source];
  });
}

// ========================================
// NORMALIZE LESSON
// ========================================

export function normalizeLesson(
  value: unknown
): ComparableLesson {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error(
      "Invalid lesson comparison data."
    );
  }

  const lesson =
    value as Record<string, unknown>;

  return {
    content: readString(lesson.content),

    shortNotes: readStringArray(
      lesson.shortNotes
    ),

    keyPoints: readStringArray(
      lesson.keyPoints
    ),

    importantFacts: readStringArray(
      lesson.importantFacts
    ),

    sources: readSources(
      lesson.sources
    ),

    sourceType:
      readString(lesson.sourceType) ||
      "manual",
  };
}

export function normalizeIncomingLesson(
  value: unknown
): ComparableLesson {
  const lesson = normalizeLesson(value);

  const raw =
    value as Record<string, unknown>;

  return {
    content: lesson.content.trim(),

    shortNotes: lesson.shortNotes.map(
      (item) => item.trim()
    ),

    keyPoints: lesson.keyPoints.map(
      (item) => item.trim()
    ),

    importantFacts: lesson.importantFacts.map(
      (item) => item.trim()
    ),

    sources: lesson.sources.map(
      (source) => ({
        title: source.title.trim(),

        ...(source.url !== undefined
          ? { url: source.url.trim() }
          : {}),

        ...(source.page !== undefined
          ? { page: source.page }
          : {}),
      })
    ),

    sourceType:
      typeof raw.sourceType === "string"
        ? raw.sourceType
        : "reference",
  };
}

// ========================================
// BUILD COMPARISON RESULT
// ========================================

function buildSectionComparison(
  changes: RawChange[]
): SectionComparison {
  const existing: DiffSegment[] = [];
  const incoming: DiffSegment[] = [];

  let added = 0;
  let removed = 0;
  let unchanged = 0;

  for (const change of changes) {
    const count = change.count ?? 1;

    if (change.added) {
      added += count;

      incoming.push({
        value: change.value,
        type: "added",
        count,
      });

      continue;
    }

    if (change.removed) {
      removed += count;

      existing.push({
        value: change.value,
        type: "removed",
        count,
      });

      continue;
    }

    unchanged += count;

    const segment: DiffSegment = {
      value: change.value,
      type: "unchanged",
      count,
    };

    existing.push(segment);
    incoming.push(segment);
  }

  return {
    existing,
    incoming,
    added,
    removed,
    unchanged,
    hasChanges:
      added > 0 || removed > 0,
  };
}

// ========================================
// COMPARE LESSON TEXT
// ========================================

export function compareText(
  existing: string,
  incoming: string
): SectionComparison {
  const changes = diffLines(
    normalizeText(existing),
    normalizeText(incoming)
  );

  return buildSectionComparison(changes);
}

// ========================================
// COMPARE LIST CONTENT
// ========================================

export function compareLists(
  existing: string[],
  incoming: string[]
): SectionComparison {
  const changes = diffArrays(
    existing,
    incoming
  );

  return buildSectionComparison(
    changes.map((change) => ({
      value: change.value.join("\n\n"),
      added: change.added,
      removed: change.removed,
      count: change.count,
    }))
  );
}

// ========================================
// FORMAT SOURCE
// ========================================

function formatSource(
  source: ComparisonSource
): string {
  return [
    `Title: ${source.title}`,

    source.url
      ? `URL: ${source.url}`
      : "",

    source.page !== undefined
      ? `Page: ${source.page}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

// ========================================
// COMPLETE LESSON COMPARISON
// ========================================

export function compareLessons(
  existing: ExistingLesson,
  incoming: ComparableLesson
): LessonComparison {
  const sections: Record<
    ComparisonTab,
    SectionComparison
  > = {
    lesson: compareText(
      existing.content,
      incoming.content
    ),

    notes: compareLists(
      existing.shortNotes,
      incoming.shortNotes
    ),

    points: compareLists(
      existing.keyPoints,
      incoming.keyPoints
    ),

    facts: compareLists(
      existing.importantFacts,
      incoming.importantFacts
    ),

    sources: compareLists(
      existing.sources.map(formatSource),
      incoming.sources.map(formatSource)
    ),
  };

  const changedSections =
    Object.values(sections).filter(
      (section) => section.hasChanges
    ).length;

  const sourceTypeChanged =
    existing.sourceType !==
    incoming.sourceType;

  return {
    existing,
    incoming,
    sections,
    changedSections,
    sourceTypeChanged,

    hasChanges:
      changedSections > 0 ||
      sourceTypeChanged,
  };
}
