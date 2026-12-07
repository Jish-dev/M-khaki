import type {
  Request,
  Response,
  NextFunction,
} from "express";

import mongoose from "mongoose";

import Topic from "../models/Topic.js";
import Subject from "../models/Subject.js";

// ========================================
// HELPERS
// ========================================

const escapeRegex = (value: string) => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

const TOPIC_FIELDS =
  "subject title titleMl slug difficulty estimatedMinutes examTypes verificationStatus status order";

const SUBJECT_FIELDS =
  "name nameMl slug icon color";

// ========================================
// GET ALL TOPICS
// GET /api/v1/topics
// ========================================

export const getTopics = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const subjects = await Subject.find({
      isActive: true,
    }).select("_id").lean();

    const subjectIds = subjects.map(
      (subject) => subject._id
    );

    const topics = await Topic.find({
      subject: { $in: subjectIds },
    })
      .select(TOPIC_FIELDS)
      .populate("subject", SUBJECT_FIELDS)
      .sort({ subject: 1, order: 1 })
      .lean();

    const data = topics.map((topic) => ({
      ...topic,

      isAvailable:
        topic.status === "published" &&
        topic.verificationStatus === "verified",
    }));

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
// SEARCH TOPICS
// GET /api/v1/topics/search?q=history
// ========================================

export const searchTopics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const query =
      typeof req.query.q === "string"
        ? req.query.q.trim()
        : "";

    if (
      query.length < 2 ||
      query.length > 100
    ) {
      res.status(400).json({
        success: false,
        message:
          "Search query must contain 2 to 100 characters",
      });

      return;
    }

    const regex = new RegExp(
      escapeRegex(query),
      "i"
    );

    const activeSubjects = await Subject.find({
      isActive: true,
    })
      .select("_id name nameMl slug")
      .lean();

    const activeIds = activeSubjects.map(
      (subject) => subject._id
    );

    const matchingIds = activeSubjects
      .filter(
        (subject) =>
          regex.test(subject.name) ||
          regex.test(subject.nameMl) ||
          regex.test(subject.slug)
      )
      .map((subject) => subject._id);

    const topics = await Topic.find({
      subject: { $in: activeIds },

      $or: [
        { title: regex },
        { titleMl: regex },
        { slug: regex },
        {
          subject: {
            $in: matchingIds,
          },
        },
      ],
    })
      .select(TOPIC_FIELDS)
      .populate("subject", SUBJECT_FIELDS)
      .sort({ order: 1 })
      .limit(50)
      .lean();

    const data = topics.map((topic) => ({
      ...topic,

      isAvailable:
        topic.status === "published" &&
        topic.verificationStatus === "verified",
    }));

    res.status(200).json({
      success: true,
      query,
      count: data.length,
      data,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// GET INDIVIDUAL TOPIC
// GET /api/v1/topics/:id
// ========================================

export const getTopicById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = req.params.id;

    if (
      typeof id !== "string" ||
      !mongoose.isValidObjectId(id)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid topic ID",
      });

      return;
    }

    const topic = await Topic.findById(id)
      .lean();

    if (!topic) {
      res.status(404).json({
        success: false,
        message: "Topic not found",
      });

      return;
    }

    const subject = await Subject.findOne({
      _id: topic.subject,
      isActive: true,
    })
      .select(SUBJECT_FIELDS)
      .lean();

    if (!subject) {
      res.status(404).json({
        success: false,
        message: "Subject not available",
      });

      return;
    }

    const isAvailable =
      topic.status === "published" &&
      topic.verificationStatus === "verified";

    // Return metadata only for draft lessons.

    if (!isAvailable) {
      res.status(200).json({
        success: true,
        message: "Learning content is under preparation",

        data: {
          _id: topic._id,
          subject,
          title: topic.title,
          titleMl: topic.titleMl,
          slug: topic.slug,
          difficulty: topic.difficulty,
          estimatedMinutes: topic.estimatedMinutes,
          examTypes: topic.examTypes,
          status: topic.status,
          verificationStatus:
            topic.verificationStatus,
          isAvailable: false,
        },
      });

      return;
    }

    // Find previous and next lessons.

    const [
      previousTopic,
      nextTopic,
    ] = await Promise.all([
      Topic.findOne({
        subject: topic.subject,
        order: { $lt: topic.order },
        status: "published",
        verificationStatus: "verified",
      })
        .sort({ order: -1 })
        .select("title titleMl slug")
        .lean(),

      Topic.findOne({
        subject: topic.subject,
        order: { $gt: topic.order },
        status: "published",
        verificationStatus: "verified",
      })
        .sort({ order: 1 })
        .select("title titleMl slug")
        .lean(),
    ]);

    res.status(200).json({
      success: true,

      data: {
        ...topic,
        subject,
        isAvailable: true,

        navigation: {
          previousTopic,
          nextTopic,
        },
      },
    });

  } catch (error) {
    next(error);
  }
};