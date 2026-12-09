
import Source from "../../models/Source.js";
import Subject from "../../models/Subject.js";

import type {
  AIReference,
} from "../../types/ai.js";

const MAX_EXCERPT_LENGTH = 12000;

function sourceError(
  message: string,
  statusCode = 409
) {
  return Object.assign(
    new Error(message),
    { statusCode }
  );
}

function safeUrl(value?: string) {
  if (!value) return undefined;

  try {
    const url = new URL(value);

    if (
      ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    ) {
      return url.href;
    }
  } catch {
    // Invalid stored URL.
  }

  return undefined;
}

function truncateExcerpt(value: string) {
  let excerpt = value
    .trim()
    .slice(0, MAX_EXCERPT_LENGTH);

  // Avoid splitting a UTF-16 surrogate pair.
  if (/[\uD800-\uDBFF]$/.test(excerpt)) {
    excerpt = excerpt.slice(0, -1);
  }

  return excerpt.trim();
}

export interface ResolvedSource {
  sourceId: string;
  title: string;
  updatedAt: string;
  isTruncated: boolean;
}

export interface SourceResolutionResult {
  references: AIReference[];
  resolvedSources: ResolvedSource[];
  warnings: string[];
}

export async function resolveVerifiedSources(
  sourceIds: string[]
): Promise<SourceResolutionResult> {
  if (sourceIds.length === 0) {
    return {
      references: [],
      resolvedSources: [],
      warnings: [],
    };
  }

  if (
    sourceIds.length > 5 ||
    new Set(sourceIds).size !== sourceIds.length ||
    sourceIds.some(
      (id) => !/^[a-f0-9]{24}$/.test(id)
    )
  ) {
    throw sourceError(
      "Invalid source selection.",
      400
    );
  }

  const sources = await Source.find({
    _id: { $in: sourceIds },
    status: "active",
    verificationStatus: "verified",
  })
    .select(
      "_id title url pageFrom pageTo subject updatedAt"
    )
    .select("+excerpt")
    .lean();

  const sourceMap = new Map(
    sources.map((source) => [
      String(source._id),
      source,
    ])
  );

  const subjectIds = [
    ...new Set(
      sources
        .filter((source) => source.subject)
        .map((source) => String(source.subject))
    ),
  ];

  const activeSubjects = await Subject.find({
    _id: { $in: subjectIds },
    isActive: true,
  })
    .select("_id")
    .lean();

  const activeSubjectIds = new Set(
    activeSubjects.map(
      (subject) => String(subject._id)
    )
  );

  const references: AIReference[] = [];
  const resolvedSources: ResolvedSource[] = [];
  const warnings: string[] = [];

  // Preserve the user's selected source order.
  for (const sourceId of sourceIds) {
    const source = sourceMap.get(sourceId);

    if (!source) {
      throw sourceError(
        "A selected source is missing, archived, or no longer verified. Refresh your source selection."
      );
    }

    if (
      source.subject &&
      !activeSubjectIds.has(String(source.subject))
    ) {
      throw sourceError(
        "A selected source belongs to an inactive subject."
      );
    }

    const originalExcerpt =
      source.excerpt?.trim() || "";

    if (originalExcerpt.length < 30) {
      throw sourceError(
        "A selected source has insufficient reference material."
      );
    }

    const title = source.title.trim();

    if (!title || title.length > 300) {
      throw sourceError(
        "A selected source has an invalid title."
      );
    }

    const excerpt =
      truncateExcerpt(originalExcerpt);

    const isTruncated =
      excerpt.length < originalExcerpt.length;

    const url = safeUrl(source.url);

    const reference: AIReference = {
      title,
      excerpt,
    };

    if (url) {
      reference.url = url;
    }

    if (
      typeof source.pageFrom === "number" &&
      Number.isInteger(source.pageFrom) &&
      source.pageFrom > 0
    ) {
      reference.page = source.pageFrom;
    }

    references.push(reference);

    resolvedSources.push({
      sourceId,
      title,
      updatedAt: source.updatedAt.toISOString(),
      isTruncated,
    });

    if (isTruncated) {
      warnings.push(
        `${title}: Only the first 12,000 characters were supplied to Mithra AI.`
      );
    }
  }

  return {
    references,
    resolvedSources,
    warnings,
  };
}
