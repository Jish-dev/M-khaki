import type {
  Request,
  Response,
  NextFunction,
} from "express";

import mongoose from "mongoose";
import { z } from "zod";

import LearningProgress from "../models/LearningProgress.js";
import Topic from "../models/Topic.js";
import Subject from "../models/Subject.js";

// ========================================
// CONFIGURATION
// ========================================

const LEARNER_KEY = "local-student";

const TOPIC_FIELDS =
  "title titleMl slug difficulty estimatedMinutes status verificationStatus order subject";

const SUBJECT_FIELDS =
  "name nameMl slug icon color";

// ========================================
// VALIDATION
// ========================================

const progressSchema = z.object({
  readingProgress: z.number().min(0).max(100),
});

const completionSchema = z.object({
  completed: z.boolean(),
});

const bookmarkSchema = z.object({
  bookmarked: z.boolean(),
});

// ========================================
// HELPERS
// ========================================

const createError = (
  message: string,
  statusCode: number
) => {
  return Object.assign(
    new Error(message),
    { statusCode }
  );
};

const calculatePercentage = (
  completed: number,
  total: number
) => {
  if (total === 0) return 0;

  return Math.round(
    (completed / total) * 100
  );
};

const getValidTopic = async (
  topicId: unknown,
  requirePublished = false
) => {
  if (
    typeof topicId !== "string" ||
    !mongoose.isObjectIdOrHexString(topicId)
  ) {
    throw createError(
      "Invalid topic ID",
      400
    );
  }

  const topic = await Topic.findById(
    topicId
  ).lean();

  if (!topic) {
    throw createError(
      "Topic not found",
      404
    );
  }

  const subject = await Subject.findOne({
    _id: topic.subject,
    isActive: true,
  }).lean();

  if (!subject) {
    throw createError(
      "Subject is not available",
      404
    );
  }

  if (
    requirePublished &&
    (
      topic.status !== "published" ||
      topic.verificationStatus !== "verified"
    )
  ) {
    throw createError(
      "Learning content is not published yet",
      409
    );
  }

  return topic;
};

// ========================================
// CREATE OR GET PROGRESS RECORD
// ========================================

const ensureProgress = async (
  topicId: mongoose.Types.ObjectId,
  subjectId: mongoose.Types.ObjectId
) => {
  try {
    return await LearningProgress.findOneAndUpdate(
      {
        learnerKey: LEARNER_KEY,
        topic: topicId,
      },
      {
        $setOnInsert: {
          learnerKey: LEARNER_KEY,
          topic: topicId,
          subject: subjectId,
          status: "not-started",
          readingProgress: 0,
          isBookmarked: false,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );
  } catch (error) {
    // Handle simultaneous creation requests.

    if (
      (error as { code?: number }).code === 11000
    ) {
      return LearningProgress.findOne({
        learnerKey: LEARNER_KEY,
        topic: topicId,
      });
    }

    throw error;
  }
};

// ========================================
// GET INDIVIDUAL TOPIC PROGRESS
// ========================================

export const getTopicProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const topic = await getValidTopic(
      req.params.topicId
    );

    const progress =
      await LearningProgress.findOne({
        learnerKey: LEARNER_KEY,
        topic: topic._id,
      }).lean();

    res.status(200).json({
      success: true,

      data: progress ?? {
        learnerKey: LEARNER_KEY,
        topic: topic._id,
        subject: topic.subject,
        status: "not-started",
        readingProgress: 0,
        isBookmarked: false,
        bookmarkedAt: null,
        startedAt: null,
        lastStudiedAt: null,
        completedAt: null,
      },
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// START LEARNING
// ========================================

export const startLearning = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const topic = await getValidTopic(
      req.params.topicId,
      true
    );

    await ensureProgress(
      topic._id,
      topic.subject
    );

    const now = new Date();

    const progress =
      await LearningProgress.findOneAndUpdate(
        {
          learnerKey: LEARNER_KEY,
          topic: topic._id,
        },
        [
          {
            $set: {
              startedAt: {
                $ifNull: ["$startedAt", now],
              },

              lastStudiedAt: now,

              status: {
                $cond: [
                  {
                    $eq: [
                      "$status",
                      "completed",
                    ],
                  },
                  "completed",
                  "in-progress",
                ],
              },
            },
          },
        ],
        {
          returnDocument: "after",
          updatePipeline: true,
        }
      );

    res.status(200).json({
      success: true,
      message: "Learning session started",
      data: progress,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// UPDATE READING PROGRESS
// ========================================

export const updateReadingProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed =
      progressSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message:
          "Reading progress must be between 0 and 100",
      });

      return;
    }

    const topic = await getValidTopic(
      req.params.topicId,
      true
    );

    await ensureProgress(
      topic._id,
      topic.subject
    );

    const now = new Date();

    const progress =
      await LearningProgress.findOneAndUpdate(
        {
          learnerKey: LEARNER_KEY,
          topic: topic._id,
        },
        [
          {
            $set: {
              readingProgress: {
                $cond: [
                  {
                    $eq: [
                      "$status",
                      "completed",
                    ],
                  },
                  100,
                  {
                    $max: [
                      "$readingProgress",
                      parsed.data.readingProgress,
                    ],
                  },
                ],
              },

              startedAt: {
                $ifNull: ["$startedAt", now],
              },

              lastStudiedAt: now,

              status: {
                $cond: [
                  {
                    $eq: [
                      "$status",
                      "completed",
                    ],
                  },
                  "completed",
                  "in-progress",
                ],
              },
            },
          },
        ],
        {
          returnDocument: "after",
          updatePipeline: true,
        }
      );

    res.status(200).json({
      success: true,
      message: "Reading progress saved",
      data: progress,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// COMPLETE OR UNDO LESSON
// ========================================

export const updateLessonCompletion = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed =
      completionSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message:
          "Completed must be a boolean value",
      });

      return;
    }

    const { completed } = parsed.data;

    const topic = await getValidTopic(
      req.params.topicId,
      completed
    );

    const filter = {
      learnerKey: LEARNER_KEY,
      topic: topic._id,
    };

    // Undo must not create a new record.

    if (!completed) {
      const existing =
        await LearningProgress.findOne(
          filter
        );

      if (
        !existing ||
        existing.status !== "completed"
      ) {
        res.status(200).json({
          success: true,
          message:
            "Lesson is not marked as completed",
          data: existing,
        });

        return;
      }

      const progress =
        await LearningProgress.findOneAndUpdate(
          {
            ...filter,
            status: "completed",
          },
          {
            $set: {
              status: "in-progress",
              completedAt: null,
            },
          },
          {
            returnDocument: "after",
            runValidators: true,
          }
        );

      res.status(200).json({
        success: true,
        message: "Lesson completion undone",
        data: progress,
      });

      return;
    }

    await ensureProgress(
      topic._id,
      topic.subject
    );

    const now = new Date();

    const progress =
      await LearningProgress.findOneAndUpdate(
        filter,
        [
          {
            $set: {
              status: "completed",

              readingProgress: 100,

              startedAt: {
                $ifNull: ["$startedAt", now],
              },

              completedAt: {
                $ifNull: ["$completedAt", now],
              },

              lastStudiedAt: now,
            },
          },
        ],
        {
          returnDocument: "after",
          updatePipeline: true,
        }
      );

    res.status(200).json({
      success: true,
      message: "Lesson completed successfully",
      data: progress,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// ADD OR REMOVE BOOKMARK
// ========================================

export const updateBookmark = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed =
      bookmarkSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message:
          "Bookmarked must be a boolean value",
      });

      return;
    }

    const topic = await getValidTopic(
      req.params.topicId
    );

    const { bookmarked } = parsed.data;

    if (bookmarked) {
      await ensureProgress(
        topic._id,
        topic.subject
      );
    }

    const progress =
      await LearningProgress.findOneAndUpdate(
        {
          learnerKey: LEARNER_KEY,
          topic: topic._id,
        },
        [
          {
            $set: {
              isBookmarked: bookmarked,

              bookmarkedAt: bookmarked
                ? {
                  $ifNull: [
                    "$bookmarkedAt",
                    new Date(),
                  ],
                }
                : null,
            },
          },
        ],
        {
          returnDocument: "after",
          updatePipeline: true,
        }
      );

    res.status(200).json({
      success: true,

      message: bookmarked
        ? "Topic bookmarked"
        : "Bookmark removed",

      data: progress,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// GET ALL LEARNING PROGRESS
// ========================================

export const getAllProgress = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const records =
      await LearningProgress.find({
        learnerKey: LEARNER_KEY,
      })
        .populate("topic", TOPIC_FIELDS)
        .populate("subject", SUBJECT_FIELDS)
        .sort({ updatedAt: -1 })
        .lean();

    const data = records.filter(
      (record) =>
        record.topic && record.subject
    );

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// GET BOOKMARKED TOPICS
// ========================================

export const getBookmarks = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const activeSubjects =
      await Subject.find({
        isActive: true,
      }).select("_id").lean();

    const records =
      await LearningProgress.find({
        learnerKey: LEARNER_KEY,
        isBookmarked: true,

        subject: {
          $in: activeSubjects.map(
            (subject) => subject._id
          ),
        },
      })
        .populate("topic", TOPIC_FIELDS)
        .populate("subject", SUBJECT_FIELDS)
        .sort({ bookmarkedAt: -1 })
        .lean();

    const data = records.filter(
      (record) =>
        record.topic && record.subject
    );

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// CONTINUE LEARNING
// ========================================

export const getContinueLearning = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const activeSubjects =
      await Subject.find({
        isActive: true,
      }).select("_id").lean();

    const availableTopics =
      await Topic.find({
        subject: {
          $in: activeSubjects.map(
            (subject) => subject._id
          ),
        },

        status: "published",
        verificationStatus: "verified",
      }).select("_id").lean();

    const progress =
      await LearningProgress.findOne({
        learnerKey: LEARNER_KEY,
        status: "in-progress",

        topic: {
          $in: availableTopics.map(
            (topic) => topic._id
          ),
        },
      })
        .populate("topic", TOPIC_FIELDS)
        .populate("subject", SUBJECT_FIELDS)
        .sort({ lastStudiedAt: -1 })
        .lean();

    res.status(200).json({
      success: true,
      data: progress,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// GET SUBJECT-WISE LEARNING PROGRESS
// ========================================

export const getSubjectProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const slug = req.params.slug;

    if (typeof slug !== "string") {
      throw createError(
        "Invalid subject slug",
        400
      );
    }

    const subject = await Subject.findOne({
      slug: slug.toLowerCase(),
      isActive: true,
    }).lean();

    if (!subject) {
      throw createError(
        "Subject not found",
        404
      );
    }

    const [topics, records] =
      await Promise.all([
        Topic.find({
          subject: subject._id,
        })
          .select(TOPIC_FIELDS)
          .sort({ order: 1 })
          .lean(),

        LearningProgress.find({
          learnerKey: LEARNER_KEY,
          subject: subject._id,
        }).lean(),
      ]);

    const progressMap = new Map(
      records.map((record) => [
        record.topic.toString(),
        record,
      ])
    );

    const data = topics.map((topic) => {
      const progress = progressMap.get(
        topic._id.toString()
      );

      return {
        ...topic,

        isAvailable:
          topic.status === "published" &&
          topic.verificationStatus === "verified",

        learningProgress: {
          status:
            progress?.status ?? "not-started",

          readingProgress:
            progress?.readingProgress ?? 0,

          isBookmarked:
            progress?.isBookmarked ?? false,

          lastStudiedAt:
            progress?.lastStudiedAt ?? null,

          completedAt:
            progress?.completedAt ?? null,
        },
      };
    });

    const completedTopics = data.filter(
      (topic) =>
        topic.learningProgress.status ===
        "completed"
    ).length;

    const inProgressTopics = data.filter(
      (topic) =>
        topic.learningProgress.status ===
        "in-progress"
    ).length;

    const bookmarkedTopics = data.filter(
      (topic) =>
        topic.learningProgress.isBookmarked
    ).length;

    const publishedTopics = data.filter(
      (topic) => topic.isAvailable
    ).length;

    res.status(200).json({
      success: true,

      data: {
        subject,

        overview: {
          totalTopics: data.length,

          publishedTopics,

          completedTopics,

          inProgressTopics,

          bookmarkedTopics,

          notStartedTopics:
            data.length -
            completedTopics -
            inProgressTopics,

          percentage: calculatePercentage(
            completedTopics,
            data.length
          ),
        },

        topics: data,
      },
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// GET OVERALL LEARNING OVERVIEW
// ========================================

export const getLearningOverview = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const subjects = await Subject.find({
      isActive: true,
    })
      .sort({ order: 1 })
      .lean();

    const subjectIds = subjects.map(
      (subject) => subject._id
    );

    const [topics, records] =
      await Promise.all([
        Topic.find({
          subject: { $in: subjectIds },
        })
          .select(
            "_id subject status verificationStatus"
          )
          .lean(),

        LearningProgress.find({
          learnerKey: LEARNER_KEY,
          subject: { $in: subjectIds },
        }).lean(),
      ]);

    const progressMap = new Map(
      records.map((record) => [
        record.topic.toString(),
        record,
      ])
    );

    const subjectProgress = subjects.map(
      (subject) => {
        const subjectTopics = topics.filter(
          (topic) =>
            topic.subject.toString() ===
            subject._id.toString()
        );

        let completedTopics = 0;
        let inProgressTopics = 0;
        let bookmarkedTopics = 0;
        let publishedTopics = 0;

        for (const topic of subjectTopics) {
          const progress = progressMap.get(
            topic._id.toString()
          );

          if (
            topic.status === "published" &&
            topic.verificationStatus === "verified"
          ) {
            publishedTopics++;
          }

          if (
            progress?.status === "completed"
          ) {
            completedTopics++;
          }

          if (
            progress?.status === "in-progress"
          ) {
            inProgressTopics++;
          }

          if (progress?.isBookmarked) {
            bookmarkedTopics++;
          }
        }

        return {
          _id: subject._id,

          name: subject.name,

          nameMl: subject.nameMl,

          slug: subject.slug,

          icon: subject.icon,

          color: subject.color,

          priority: subject.priority,

          totalTopics: subjectTopics.length,

          publishedTopics,

          completedTopics,

          inProgressTopics,

          bookmarkedTopics,

          notStartedTopics:
            subjectTopics.length -
            completedTopics -
            inProgressTopics,

          percentage: calculatePercentage(
            completedTopics,
            subjectTopics.length
          ),
        };
      }
    );

    const totals = subjectProgress.reduce(
      (acc, subject) => ({
        totalTopics:
          acc.totalTopics +
          subject.totalTopics,

        publishedTopics:
          acc.publishedTopics +
          subject.publishedTopics,

        completedTopics:
          acc.completedTopics +
          subject.completedTopics,

        inProgressTopics:
          acc.inProgressTopics +
          subject.inProgressTopics,

        bookmarkedTopics:
          acc.bookmarkedTopics +
          subject.bookmarkedTopics,

        notStartedTopics:
          acc.notStartedTopics +
          subject.notStartedTopics,
      }),
      {
        totalTopics: 0,
        publishedTopics: 0,
        completedTopics: 0,
        inProgressTopics: 0,
        bookmarkedTopics: 0,
        notStartedTopics: 0,
      }
    );

    res.status(200).json({
      success: true,

      data: {
        overview: {
          totalSubjects: subjects.length,

          ...totals,

          overallPercentage:
            calculatePercentage(
              totals.completedTopics,
              totals.totalTopics
            ),
        },

        subjects: subjectProgress,
      },
    });

  } catch (error) {
    next(error);
  }
};