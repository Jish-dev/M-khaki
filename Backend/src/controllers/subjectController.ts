import type {
  Request,
  Response,
  NextFunction,
} from "express";

import Subject from "../models/Subject.js";
import Topic from "../models/Topic.js";

// ========================================
// GET ALL SUBJECTS
// GET /api/v1/subjects
// ========================================

export const getSubjects = async (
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

    const data = await Promise.all(
      subjects.map(async (subject) => {
        const [
          totalTopics,
          publishedTopics,
        ] = await Promise.all([
          Topic.countDocuments({
            subject: subject._id,
          }),

          Topic.countDocuments({
            subject: subject._id,
            status: "published",
            verificationStatus: "verified",
          }),
        ]);

        return {
          ...subject,
          totalTopics,
          publishedTopics,
          pendingTopics:
            totalTopics - publishedTopics,
        };
      })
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
// GET SUBJECT DETAILS
// GET /api/v1/subjects/:slug
// ========================================

export const getSubjectBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const slug = req.params.slug;

    if (typeof slug !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid subject slug",
      });

      return;
    }

    const subject = await Subject.findOne({
      slug: slug.toLowerCase(),
      isActive: true,
    }).lean();

    if (!subject) {
      res.status(404).json({
        success: false,
        message: "Subject not found",
      });

      return;
    }

    const [
      totalTopics,
      publishedTopics,
    ] = await Promise.all([
      Topic.countDocuments({
        subject: subject._id,
      }),

      Topic.countDocuments({
        subject: subject._id,
        status: "published",
        verificationStatus: "verified",
      }),
    ]);

    res.status(200).json({
      success: true,

      data: {
        ...subject,
        totalTopics,
        publishedTopics,
        pendingTopics:
          totalTopics - publishedTopics,
      },
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// GET SUBJECT TOPICS
// GET /api/v1/subjects/:slug/topics
// ========================================

export const getSubjectTopics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const slug = req.params.slug;

    if (typeof slug !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid subject slug",
      });

      return;
    }

    const subject = await Subject.findOne({
      slug: slug.toLowerCase(),
      isActive: true,
    }).lean();

    if (!subject) {
      res.status(404).json({
        success: false,
        message: "Subject not found",
      });

      return;
    }

    const topics = await Topic.find({
      subject: subject._id,
    })
      .select(
        "subject title titleMl slug difficulty estimatedMinutes examTypes verificationStatus status order"
      )
      .sort({ order: 1 })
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
      subject,
      data,
    });

  } catch (error) {
    next(error);
  }
};