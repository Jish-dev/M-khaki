
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import mongoose from "mongoose";

import Source from "../models/Source.js";
import Subject from "../models/Subject.js";

import {
  createSourceSchema,
  updateSourceSchema,
  verifySourceSchema,
  sourceStatusSchema,
  sourceFilterSchema,
  aiSourceSelectionSchema,
} from "../validators/sourceValidator.js";

// ========================================
// CONSTANTS
// ========================================

const SUBJECT_FIELDS =
  "name nameMl slug icon color isActive";

const SOURCE_LIST_FIELDS = [
  "title",
  "titleMl",
  "sourceType",
  "language",
  "subject",
  "author",
  "publisher",
  "edition",
  "publicationYear",
  "url",
  "pageFrom",
  "pageTo",
  "description",
  "tags",
  "verificationStatus",
  "verificationNotes",
  "verifiedAt",
  "status",
  "createdAt",
  "updatedAt",
].join(" ");

// ========================================
// HELPERS
// ========================================

function httpError(
  message: string,
  statusCode: number
) {
  return Object.assign(new Error(message), {
    statusCode,
  });
}

function getAdminId(req: Request) {
  const id = req.user?.id;

  if (!id || !mongoose.isObjectIdOrHexString(id)) {
    throw httpError("Unauthorized.", 401);
  }

  return id;
}

function getSourceId(req: Request) {
  const id = req.params.id;

  if (
    typeof id !== "string" ||
    !mongoose.isObjectIdOrHexString(id)
  ) {
    throw httpError("Invalid source ID.", 400);
  }

  return id;
}

function escapeRegex(value: string) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
}

async function validateSubject(
  subjectId: string | null
) {
  if (!subjectId) return;

  const subject = await Subject.findOne({
    _id: subjectId,
    isActive: true,
  }).select("_id");

  if (!subject) {
    throw httpError(
      "Subject does not exist or is inactive.",
      400
    );
  }
}

function validatePageRange(
  pageFrom: number | null,
  pageTo: number | null
) {
  if (
    pageTo !== null &&
    (pageFrom === null || pageTo < pageFrom)
  ) {
    throw httpError("Invalid page range.", 400);
  }
}

// ========================================
// GET SOURCE OVERVIEW
// GET /overview
// ========================================

export async function getSourceOverview(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const [
      totalSources,
      activeSources,
      archivedSources,
      verifiedSources,
      pendingSources,
      rejectedSources,
      sourceTypes,
      recentSources,
    ] = await Promise.all([
      Source.countDocuments(),

      Source.countDocuments({
        status: "active",
      }),

      Source.countDocuments({
        status: "archived",
      }),

      Source.countDocuments({
        status: "active",
        verificationStatus: "verified",
      }),

      Source.countDocuments({
        status: "active",
        verificationStatus: "pending",
      }),

      Source.countDocuments({
        status: "active",
        verificationStatus: "rejected",
      }),

      Source.aggregate([
        {
          $match: {
            status: "active",
          },
        },
        {
          $group: {
            _id: "$sourceType",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]),

      Source.find()
        .select(SOURCE_LIST_FIELDS)
        .populate("subject", SUBJECT_FIELDS)
        .sort({ updatedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    res.json({
      success: true,

      data: {
        overview: {
          totalSources,
          activeSources,
          archivedSources,
          verifiedSources,
          pendingSources,
          rejectedSources,

          verificationPercentage:
            activeSources > 0
              ? Math.round(
                  (verifiedSources / activeSources) * 100
                )
              : 0,
        },

        sourceTypes,
        recentSources,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// GET ALL SOURCES
// GET /
// ========================================

export async function getSources(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const parsed = sourceFilterSchema.safeParse(
      req.query
    );

    if (!parsed.success) {
      throw httpError(
        parsed.error.issues[0]?.message ||
          "Invalid filters.",
        400
      );
    }

    const {
      search,
      subject,
      sourceType,
      language,
      verificationStatus,
      status,
      page,
      limit,
    } = parsed.data;

    const filter: Record<string, unknown> = {};

    if (subject) {
      filter.subject =
        subject === "general" ? null : subject;
    }

    if (sourceType) {
      filter.sourceType = sourceType;
    }

    if (language) {
      filter.language = language;
    }

    if (verificationStatus) {
      filter.verificationStatus =
        verificationStatus;
    }

    if (status) {
      filter.status = status;
    }

    if (search) {
      const regex = new RegExp(
        escapeRegex(search),
        "i"
      );

      filter.$or = [
        { title: regex },
        { titleMl: regex },
        { author: regex },
        { publisher: regex },
        { tags: regex },
      ];
    }

    const total = await Source.countDocuments(
      filter
    );

    const totalPages = Math.ceil(total / limit);

    const sources = await Source.find(filter)
      .select(SOURCE_LIST_FIELDS)
      .populate("subject", SUBJECT_FIELDS)
      .sort({
        updatedAt: -1,
        _id: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({
      success: true,
      count: sources.length,

      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },

      data: sources,
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// GET SINGLE SOURCE
// GET /:id
// ========================================

export async function getSourceById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = getSourceId(req);

    const source = await Source.findById(id)
      .select("+excerpt")
      .populate("subject", SUBJECT_FIELDS)
      .lean();

    if (!source) {
      throw httpError("Source not found.", 404);
    }

    res.json({
      success: true,
      data: source,
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// CREATE SOURCE
// POST /
// ========================================

export async function createSource(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const adminId = getAdminId(req);

    const parsed = createSourceSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      throw httpError(
        parsed.error.issues[0]?.message ||
          "Invalid source data.",
        400
      );
    }

    const data = parsed.data;

    await validateSubject(data.subject);

    const source = await Source.create({
      ...data,

      verificationStatus: "pending",
      verificationNotes: "",

      verifiedBy: null,
      verifiedAt: null,

      status: "active",

      createdBy: adminId,
      updatedBy: adminId,
    });

    await source.populate(
      "subject",
      SUBJECT_FIELDS
    );

    res.status(201).json({
      success: true,
      message: "Source created successfully.",
      data: source,
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// UPDATE SOURCE
// PATCH /:id
// ========================================

export async function updateSource(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = getSourceId(req);
    const adminId = getAdminId(req);

    const parsed = updateSourceSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      throw httpError(
        parsed.error.issues[0]?.message ||
          "Invalid update data.",
        400
      );
    }

    const existing = await Source.findById(id);

    if (!existing) {
      throw httpError("Source not found.", 404);
    }

    if (existing.status === "archived") {
      throw httpError(
        "Restore this source before editing.",
        409
      );
    }

    const data = parsed.data;

    if (data.subject !== undefined) {
      await validateSubject(data.subject);
    }

    const pageFrom =
      data.pageFrom !== undefined
        ? data.pageFrom
        : existing.pageFrom;

    const pageTo =
      data.pageTo !== undefined
        ? data.pageTo
        : existing.pageTo;

    validatePageRange(pageFrom, pageTo);

    const source = await Source.findOneAndUpdate(
      {
        _id: id,
        updatedAt: existing.updatedAt,
      },

      {
        $set: {
          ...data,

          // Every edit requires re-verification.
          verificationStatus: "pending",
          verificationNotes: "",

          verifiedBy: null,
          verifiedAt: null,

          updatedBy: adminId,
        },
      },

      {
        returnDocument: "after",
        runValidators: true,
      }
    )
      .select("+excerpt")
      .populate("subject", SUBJECT_FIELDS);

    if (!source) {
      throw httpError(
        "Source was changed. Refresh and try again.",
        409
      );
    }

    res.json({
      success: true,
      message:
        "Source updated. Re-verification required.",
      data: source,
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// VERIFY SOURCE
// PATCH /:id/verification
// ========================================

export async function verifySource(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = getSourceId(req);
    const adminId = getAdminId(req);

    const parsed = verifySourceSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      throw httpError(
        parsed.error.issues[0]?.message ||
          "Invalid verification data.",
        400
      );
    }

    const existing = await Source.findById(id)
      .select("+excerpt");

    if (!existing) {
      throw httpError("Source not found.", 404);
    }

    if (existing.status !== "active") {
      throw httpError(
        "Archived sources cannot be verified.",
        409
      );
    }

    const {
      verificationStatus,
      verificationNotes,
    } = parsed.data;

    const isVerified =
      verificationStatus === "verified";

    if (isVerified) {
      if (!existing.excerpt?.trim()) {
        throw httpError(
          "Reference material is required.",
          400
        );
      }

      if (
        !existing.url &&
        !existing.author &&
        !existing.publisher
      ) {
        throw httpError(
          "Provide a URL, author or publisher.",
          400
        );
      }

      if (existing.subject) {
        await validateSubject(
          existing.subject.toString()
        );
      }
    }

    const source = await Source.findOneAndUpdate(
      {
        _id: id,
        updatedAt: existing.updatedAt,
        status: "active",
      },

      {
        $set: {
          verificationStatus,
          verificationNotes,

          verifiedBy: isVerified
            ? adminId
            : null,

          verifiedAt: isVerified
            ? new Date()
            : null,

          updatedBy: adminId,
        },
      },

      {
        returnDocument: "after",
        runValidators: true,
      }
    )
      .select("+excerpt")
      .populate("subject", SUBJECT_FIELDS);

    if (!source) {
      throw httpError(
        "Source was changed. Refresh and try again.",
        409
      );
    }

    res.json({
      success: true,
      message: "Source verification updated.",
      data: source,
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// ARCHIVE / RESTORE SOURCE
// PATCH /:id/status
// ========================================

export async function updateSourceStatus(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = getSourceId(req);
    const adminId = getAdminId(req);

    const parsed = sourceStatusSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      throw httpError("Invalid source status.", 400);
    }

    const existing = await Source.findById(id);

    if (!existing) {
      throw httpError("Source not found.", 404);
    }

    const { status } = parsed.data;

    if (existing.status === status) {
      res.json({
        success: true,
        message: "Source status is unchanged.",
        data: existing,
      });

      return;
    }

    const source = await Source.findOneAndUpdate(
      {
        _id: id,
        updatedAt: existing.updatedAt,
      },

      {
        $set: {
          status,

          verificationStatus: "pending",
          verificationNotes: "",

          verifiedBy: null,
          verifiedAt: null,

          updatedBy: adminId,
        },
      },

      {
        returnDocument: "after",
        runValidators: true,
      }
    ).populate("subject", SUBJECT_FIELDS);

    if (!source) {
      throw httpError(
        "Source was changed. Refresh and try again.",
        409
      );
    }

    res.json({
      success: true,

      message:
        status === "archived"
          ? "Source archived successfully."
          : "Source restored. Verification required.",

      data: source,
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// GET VERIFIED AI SOURCES
// POST /ai-selection
// ========================================

export async function getAISources(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const parsed =
      aiSourceSelectionSchema.safeParse(req.body);

    if (!parsed.success) {
      throw httpError(
        parsed.error.issues[0]?.message ||
          "Invalid source selection.",
        400
      );
    }

    const sourceIds = parsed.data.sourceIds.map(
      (id) => id.toLowerCase()
    );

    const sources = await Source.find({
      _id: {
        $in: sourceIds,
      },

      status: "active",
      verificationStatus: "verified",
    })
      .select("+excerpt")
      .lean();

    if (sources.length !== sourceIds.length) {
      throw httpError(
        "One or more sources are unavailable or unverified.",
        409
      );
    }

    const subjectIds = [
      ...new Set(
        sources
          .filter((source) => source.subject)
          .map((source) => source.subject!.toString())
      ),
    ];

    if (subjectIds.length > 0) {
      const activeSubjects =
        await Subject.countDocuments({
          _id: { $in: subjectIds },
          isActive: true,
        });

      if (activeSubjects !== subjectIds.length) {
        throw httpError(
          "A selected source belongs to an inactive subject.",
          409
        );
      }
    }

    const sourceMap = new Map(
      sources.map((source) => [
        source._id.toString(),
        source,
      ])
    );

    const references = sourceIds.map((id) => {
      const source = sourceMap.get(id)!;

      // Existing Mithra AI accepts 12,000
      // characters per reference.
      const excerpt = source.excerpt.slice(0, 12000);

      return {
        sourceId: source._id.toString(),

        title: source.title,

        ...(source.url
          ? { url: source.url }
          : {}),

        ...(source.pageFrom
          ? { page: source.pageFrom }
          : {}),

        excerpt,

        isTruncated:
          source.excerpt.length > 12000,
      };
    });

    res.json({
      success: true,
      count: references.length,
      data: references,
    });
  } catch (error) {
    next(error);
  }
}
