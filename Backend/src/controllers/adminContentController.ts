import type {
  Request,
  Response,
  NextFunction,
} from "express";

import mongoose from "mongoose";
import { z } from "zod";

import Subject from "../models/Subject.js";
import Topic from "../models/Topic.js";

import {
  createSubjectSchema,
  updateSubjectSchema,
  createTopicSchema,
  updateTopicSchema,
  updateLessonSchema,
  verificationSchema,
  topicFilterSchema,
} from "../validators/adminContentValidator.js";

// ========================================
// HELPERS
// ========================================

const createError = (
  message: string,
  statusCode: number
) =>
  Object.assign(new Error(message), {
    statusCode,
  });

const validateId = (id: unknown): string => {
  if (
    typeof id !== "string" ||
    !mongoose.isObjectIdOrHexString(id)
  ) {
    throw createError("Invalid document ID", 400);
  }

  return id;
};

const validate = <T>(
  schema: z.ZodType<T>,
  data: unknown
): T => {
  const parsed = schema.safeParse(data);

  if (!parsed.success) {
    const message = parsed.error.issues
      .map((issue) => {
        const path = issue.path.join(".");

        return path
          ? `${path}: ${issue.message}`
          : issue.message;
      })
      .join("; ");

    throw createError(message, 400);
  }

  return parsed.data;
};

const handleError = (
  error: unknown,
  next: NextFunction
) => {
  if (
    (error as { code?: number })?.code === 11000
  ) {
    next(
      createError(
        "A document with this slug already exists",
        409
      )
    );

    return;
  }

  next(error);
};

const escapeRegex = (value: string) =>
  value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

const SUBJECT_FIELDS =
  "name nameMl slug icon color priority isActive";

const TOPIC_LIST_FIELDS =
  "subject title titleMl slug description difficulty estimatedMinutes examTypes sourceType verificationStatus status order createdAt updatedAt";

// ========================================
// ADMIN DASHBOARD OVERVIEW
// ========================================

export const getAdminContentOverview = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const [
      totalSubjects,
      activeSubjects,
      totalTopics,
      draftTopics,
      publishedTopics,
      pendingVerification,
      verifiedTopics,
      rejectedTopics,
      aiGeneratedTopics,
      recentTopics,
    ] = await Promise.all([
      Subject.countDocuments(),

      Subject.countDocuments({
        isActive: true,
      }),

      Topic.countDocuments(),

      Topic.countDocuments({
        status: "draft",
      }),

      Topic.countDocuments({
        status: "published",
        verificationStatus: "verified",
      }),

      Topic.countDocuments({
        verificationStatus: "pending",
      }),

      Topic.countDocuments({
        verificationStatus: "verified",
      }),

      Topic.countDocuments({
        verificationStatus: "rejected",
      }),

      Topic.countDocuments({
        sourceType: "ai-generated",
      }),

      Topic.find()
        .select(TOPIC_LIST_FIELDS)
        .populate("subject", SUBJECT_FIELDS)
        .sort({ updatedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    res.status(200).json({
      success: true,

      data: {
        overview: {
          totalSubjects,
          activeSubjects,
          inactiveSubjects:
            totalSubjects - activeSubjects,

          totalTopics,
          draftTopics,
          publishedTopics,
          pendingVerification,
          verifiedTopics,
          rejectedTopics,
          aiGeneratedTopics,

          publishingPercentage:
            totalTopics > 0
              ? Math.round(
                (publishedTopics / totalTopics) * 100
              )
              : 0,
        },

        recentTopics,
      },
    });
  } catch (error) {
    handleError(error, next);
  }
};

// ========================================
// GET ALL SUBJECTS
// ========================================

export const getAdminSubjects = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const [subjects, topics] =
      await Promise.all([
        Subject.find()
          .sort({ order: 1, name: 1 })
          .lean(),

        Topic.find()
          .select(
            "subject status verificationStatus"
          )
          .lean(),
      ]);

    const data = subjects.map((subject) => {
      const subjectTopics = topics.filter(
        (topic) =>
          topic.subject.toString() ===
          subject._id.toString()
      );

      return {
        ...subject,

        totalTopics: subjectTopics.length,

        publishedTopics: subjectTopics.filter(
          (topic) =>
            topic.status === "published" &&
            topic.verificationStatus === "verified"
        ).length,

        draftTopics: subjectTopics.filter(
          (topic) => topic.status === "draft"
        ).length,

        pendingTopics: subjectTopics.filter(
          (topic) =>
            topic.verificationStatus === "pending"
        ).length,
      };
    });

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    handleError(error, next);
  }
};

// ========================================
// GET SINGLE SUBJECT
// ========================================

export const getAdminSubjectById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = validateId(req.params.id);

    const subject = await Subject.findById(id)
      .lean();

    if (!subject) {
      throw createError("Subject not found", 404);
    }

    res.status(200).json({
      success: true,
      data: subject,
    });
  } catch (error) {
    handleError(error, next);
  }
};

// ========================================
// CREATE SUBJECT
// ========================================

export const createAdminSubject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = validate(
      createSubjectSchema,
      req.body
    );

    const subject = await Subject.create(data);

    res.status(201).json({
      success: true,
      message: "Subject created successfully",
      data: subject,
    });
  } catch (error) {
    handleError(error, next);
  }
};

// ========================================
// UPDATE SUBJECT
// ========================================

export const updateAdminSubject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = validateId(req.params.id);

    const data = validate(
      updateSubjectSchema,
      req.body
    );

    const subject =
      await Subject.findByIdAndUpdate(
        id,
        {
          $set: data,
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!subject) {
      throw createError("Subject not found", 404);
    }

    res.status(200).json({
      success: true,
      message: "Subject updated successfully",
      data: subject,
    });
  } catch (error) {
    handleError(error, next);
  }
};

// ========================================
// GET ALL TOPICS WITH FILTERS
// ========================================

export const getAdminTopics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const query = validate(
      topicFilterSchema,
      req.query
    );

    const filter: Record<string, unknown> = {};

    if (query.subject) {
      filter.subject = query.subject;
    }

    if (query.status) {
      filter.status = query.status;
    }

    if (query.verificationStatus) {
      filter.verificationStatus =
        query.verificationStatus;
    }

    if (query.difficulty) {
      filter.difficulty = query.difficulty;
    }

    if (query.examType) {
      filter.examTypes = query.examType;
    }
    
    if (query.search) {
      const search = new RegExp(
        escapeRegex(query.search),
        "i"
      );

      filter.$or = [
        { title: search },
        { titleMl: search },
        { slug: search },
      ];
    }

    const skip =
      (query.page - 1) * query.limit;

    const [topics, total] =
      await Promise.all([
        Topic.find(filter)
          .select(TOPIC_LIST_FIELDS)
          .populate("subject", SUBJECT_FIELDS)
          .sort({
            subject: 1,
            order: 1,
            _id: 1,
          })
          .skip(skip)
          .limit(query.limit)
          .lean(),

        Topic.countDocuments(filter),
      ]);

    res.status(200).json({
      success: true,

      count: topics.length,

      pagination: {
        page: query.page,
        limit: query.limit,
        total,

        totalPages: Math.ceil(
          total / query.limit
        ),

        hasNextPage:
          skip + topics.length < total,

        hasPreviousPage: query.page > 1,
      },

      data: topics,
    });
  } catch (error) {
    handleError(error, next);
  }
};

// ========================================
// GET SINGLE TOPIC INCLUDING DRAFT CONTENT
// ========================================

export const getAdminTopicById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = validateId(req.params.id);

    const topic = await Topic.findById(id)
      .populate("subject", SUBJECT_FIELDS)
      .lean();

    if (!topic) {
      throw createError("Topic not found", 404);
    }

    res.status(200).json({
      success: true,
      data: topic,
    });
  } catch (error) {
    handleError(error, next);
  }
};

// ========================================
// CREATE TOPIC
// ========================================

export const createAdminTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = validate(
      createTopicSchema,
      req.body
    );

    const subject = await Subject.findOne({
      _id: data.subject,
      isActive: true,
    }).lean();

    if (!subject) {
      throw createError(
        "Active subject not found",
        404
      );
    }

    const topic = await Topic.create({
      ...data,

      content: "",
      shortNotes: [],
      keyPoints: [],
      importantFacts: [],
      sources: [],

      sourceType: "manual",

      verificationStatus: "pending",

      status: "draft",
    });

    res.status(201).json({
      success: true,
      message: "Topic created successfully",
      data: topic,
    });
  } catch (error) {
    handleError(error, next);
  }
};

// ========================================
// UPDATE TOPIC METADATA
// ========================================

export const updateAdminTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = validateId(req.params.id);

    const data = validate(
      updateTopicSchema,
      req.body
    );

    // Changing topic order alone does not
    // invalidate lesson verification.

    const requiresVerification =
      Object.keys(data).some(
        (key) => key !== "order"
      );

    const topic =
      await Topic.findByIdAndUpdate(
        id,
        {
          $set: {
            ...data,

            ...(requiresVerification
              ? {
                status: "draft",
                verificationStatus: "pending",
              }
              : {}),
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!topic) {
      throw createError("Topic not found", 404);
    }

    res.status(200).json({
      success: true,

      message: requiresVerification
        ? "Topic updated and requires verification"
        : "Topic order updated",

      data: topic,
    });
  } catch (error) {
    handleError(error, next);
  }
};

// ========================================
// SAVE LESSON CONTENT
// ========================================

export const updateAdminLesson = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = validateId(req.params.id);

    const data = validate(
      updateLessonSchema,
      req.body
    );

    const topic =
      await Topic.findByIdAndUpdate(
        id,
        {
          $set: {
            ...data,

            status: "draft",

            verificationStatus: "pending",
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!topic) {
      throw createError("Topic not found", 404);
    }

    res.status(200).json({
      success: true,

      message:
        "Lesson saved as draft. Verification required.",

      data: topic,
    });
  } catch (error) {
    handleError(error, next);
  }
};

// ========================================
// VERIFY OR REJECT LESSON
// ========================================

export const verifyAdminTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = validateId(req.params.id);

    const { verificationStatus } = validate(
      verificationSchema,
      req.body
    );

    const existing = await Topic.findById(id);

    if (!existing) {
      throw createError("Topic not found", 404);
    }

    if (verificationStatus === "verified") {
      if (!existing.content?.trim()) {
        throw createError(
          "Lesson content is required before verification",
          400
        );
      }

      if (!existing.sources?.length) {
        throw createError(
          "At least one source reference is required",
          400
        );
      }

      if (
        existing.sources.some(
          (source) => !source.title?.trim()
        )
      ) {
        throw createError(
          "Every source must have a title",
          400
        );
      }
    }

    // Prevent verification if content changed
    // after the document was read.

    const topic = await Topic.findOneAndUpdate(
      {
        _id: id,
        updatedAt: existing.updatedAt,
      },
      {
        $set: {
          verificationStatus,

          status:
            verificationStatus === "verified"
              ? existing.status
              : "draft",
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!topic) {
      throw createError(
        "Topic changed during verification. Refresh and retry.",
        409
      );
    }

    res.status(200).json({
      success: true,

      message:
        verificationStatus === "verified"
          ? "Lesson marked as verified"
          : verificationStatus === "rejected"
            ? "Lesson rejected"
            : "Verification reset to pending",

      data: topic,
    });
  } catch (error) {
    handleError(error, next);
  }
};

// ========================================
// PUBLISH TOPIC
// ========================================

export const publishAdminTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = validateId(req.params.id);

    const existing = await Topic.findById(id);

    if (!existing) {
      throw createError("Topic not found", 404);
    }

    if (
      existing.verificationStatus !== "verified"
    ) {
      throw createError(
        "Lesson must be verified before publishing",
        409
      );
    }

    if (!existing.content?.trim()) {
      throw createError(
        "Lesson content is empty",
        400
      );
    }

    if (
      !existing.sources?.length ||
      existing.sources.some(
        (source) => !source.title?.trim()
      )
    ) {
      throw createError(
        "Valid source references are required",
        400
      );
    }

    const subject = await Subject.findOne({
      _id: existing.subject,
      isActive: true,
    }).lean();

    if (!subject) {
      throw createError(
        "Cannot publish under an inactive subject",
        409
      );
    }

    const topic = await Topic.findOneAndUpdate(
      {
        _id: id,

        verificationStatus: "verified",

        updatedAt: existing.updatedAt,
      },
      {
        $set: {
          status: "published",
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!topic) {
      throw createError(
        "Topic changed during publishing. Refresh and retry.",
        409
      );
    }

    res.status(200).json({
      success: true,

      message: "Lesson published successfully",

      data: topic,
    });
  } catch (error) {
    handleError(error, next);
  }
};

// ========================================
// UNPUBLISH TOPIC
// ========================================

export const unpublishAdminTopic = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = validateId(req.params.id);

    const topic =
      await Topic.findByIdAndUpdate(
        id,
        {
          $set: {
            status: "draft",
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!topic) {
      throw createError("Topic not found", 404);
    }

    res.status(200).json({
      success: true,

      message: "Lesson unpublished successfully",

      data: topic,
    });
  } catch (error) {
    handleError(error, next);
  }
};