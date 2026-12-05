import type {
  Request,
  Response,
  NextFunction,
} from "express";

import mongoose from "mongoose";

import { z } from "zod";

import StudyPlan from "../models/StudyPlan.js";

import {
  STUDY_CONFIG,
} from "../config/studyConfig.js";

import {
  getMissionCalendar,
} from "../utils/missionDate.js";

import {
  calculateDayProgress,
  getOverallProgress,
} from "../services/progressService.js";

// ========================================
// VALIDATION
// ========================================

const daySchema = z.coerce
  .number()
  .int()
  .min(1)
  .max(STUDY_CONFIG.totalDays);

const taskUpdateSchema = z.object({
  completed: z.boolean(),
});

const notesSchema = z.object({
  notes: z.string().trim().max(10000),
});

// ========================================
// GET ALL STUDY PLANS
// GET /api/v1/mission
// ========================================

export const getMissionPlans = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const phaseSchema = z.coerce
      .number()
      .int()
      .min(1)
      .max(5);

    let phase: number | undefined;

    if (req.query.phase !== undefined) {
      const result =
        phaseSchema.safeParse(
          req.query.phase
        );

      if (!result.success) {
        res.status(400).json({
          success: false,
          message: "Invalid phase",
        });

        return;
      }

      phase = result.data;
    }

    const filter =
      phase !== undefined
        ? { phase }
        : {};

    const plans = await StudyPlan.find(
      filter
    )
      .sort({ day: 1 })
      .lean();

    const data = plans.map(
      (plan) => ({
        ...plan,

        progress:
          calculateDayProgress(plan),
      })
    );

    res.status(200).json({
      success: true,

      count: data.length,

      calendar: getMissionCalendar(),

      data,
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// GET TODAY'S STUDY PLAN
// GET /api/v1/mission/today
// ========================================

export const getTodayPlan = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const calendar =
      getMissionCalendar();

    const plan = await StudyPlan.findOne({
      day: calendar.currentDay,
    }).lean();

    if (!plan) {
      res.status(404).json({
        success: false,

        message:
          "Today's study plan not found",
      });

      return;
    }

    res.status(200).json({
      success: true,

      calendar,

      isPreview:
        !calendar.hasStarted ||
        calendar.hasEnded,

      data: {
        ...plan,

        progress:
          calculateDayProgress(plan),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// GET SPECIFIC DAY
// GET /api/v1/mission/:day
// ========================================

export const getDayPlan = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = daySchema.safeParse(
      req.params.day
    );

    if (!result.success) {
      res.status(400).json({
        success: false,

        message:
          "Day must be between 1 and 150",
      });

      return;
    }

    const plan = await StudyPlan.findOne({
      day: result.data,
    }).lean();

    if (!plan) {
      res.status(404).json({
        success: false,

        message: "Study plan not found",
      });

      return;
    }

    res.status(200).json({
      success: true,

      data: {
        ...plan,

        progress:
          calculateDayProgress(plan),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// GET OVERALL PROGRESS
// GET /api/v1/mission/progress
// ========================================

export const getMissionProgress = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const progress =
      await getOverallProgress();

    res.status(200).json({
      success: true,

      data: progress,
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// COMPLETE / UNDO TASK
// PATCH /api/v1/mission/:day/task/:taskId
// ========================================

export const updateTaskStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const dayResult =
      daySchema.safeParse(
        req.params.day
      );

    if (!dayResult.success) {
      res.status(400).json({
        success: false,
        message: "Invalid mission day",
      });

      return;
    }

    const taskId = req.params.taskId;

    if (
      typeof taskId !== "string" ||
      !mongoose.isValidObjectId(taskId)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });

      return;
    }

    const bodyResult =
      taskUpdateSchema.safeParse(
        req.body
      );

    if (!bodyResult.success) {
      res.status(400).json({
        success: false,

        message:
          "Completed must be true or false",
      });

      return;
    }

    const { completed } =
      bodyResult.data;

    const now = new Date();

    const objectId =
      new mongoose.Types.ObjectId(
        taskId
      );

    // Atomic task and day status update.
    // Prevents simultaneous task updates
    // from overwriting each other.

    const plan =
      await StudyPlan.findOneAndUpdate(
        {
          day: dayResult.data,
          "tasks._id": objectId,
        },

        [
          {
            $set: {
              tasks: {
                $map: {
                  input: "$tasks",
                  as: "task",

                  in: {
                    $cond: [
                      {
                        $eq: [
                          "$$task._id",
                          objectId,
                        ],
                      },

                      {
                        $mergeObjects: [
                          "$$task",

                          {
                            completed,

                            completedAt:
                              completed
                                ? {
                                    $ifNull: [
                                      "$$task.completedAt",
                                      now,
                                    ],
                                  }
                                : null,
                          },
                        ],
                      },

                      "$$task",
                    ],
                  },
                },
              },
            },
          },

          {
            $set: {
              status: {
                $switch: {
                  branches: [
                    {
                      case: {
                        $and: [
                          {
                            $gt: [
                              {
                                $size:
                                  "$tasks",
                              },
                              0,
                            ],
                          },
                          {
                            $allElementsTrue: [
                              {
                                $map: {
                                  input:
                                    "$tasks",

                                  as: "task",

                                  in: "$$task.completed",
                                },
                              },
                            ],
                          },
                        ],
                      },

                      then: "completed",
                    },

                    {
                      case: {
                        $anyElementTrue: [
                          {
                            $map: {
                              input:
                                "$tasks",

                              as: "task",

                              in: "$$task.completed",
                            },
                          },
                        ],
                      },

                      then: "in-progress",
                    },
                  ],

                  default: "pending",
                },
              },
            },
          },

          {
            $set: {
              completedAt: {
                $cond: [
                  {
                    $eq: [
                      "$status",
                      "completed",
                    ],
                  },

                  {
                    $ifNull: [
                      "$completedAt",
                      now,
                    ],
                  },

                  null,
                ],
              },

              updatedAt: now,
            },
          },
        ],

        {
          returnDocument: "after",
          updatePipeline: true,
        }
      );

    if (!plan) {
      res.status(404).json({
        success: false,

        message:
          "Study plan or task not found",
      });

      return;
    }

    res.status(200).json({
      success: true,

      message: completed
        ? "Task completed successfully"
        : "Task marked as incomplete",

      data: {
        ...plan.toObject(),

        progress:
          calculateDayProgress(plan),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// UPDATE STUDY NOTES
// PATCH /api/v1/mission/:day/notes
// ========================================

export const updateStudyNotes = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const dayResult =
      daySchema.safeParse(
        req.params.day
      );

    if (!dayResult.success) {
      res.status(400).json({
        success: false,
        message: "Invalid mission day",
      });

      return;
    }

    const notesResult =
      notesSchema.safeParse(req.body);

    if (!notesResult.success) {
      res.status(400).json({
        success: false,

        message:
          "Notes must be a string with a maximum of 10000 characters",
      });

      return;
    }

    const plan =
      await StudyPlan.findOneAndUpdate(
        {
          day: dayResult.data,
        },

        {
          $set: {
            notes: notesResult.data.notes,
          },
        },

        {
          returnDocument: "after",

          runValidators: true,
        }
      );

    if (!plan) {
      res.status(404).json({
        success: false,
        message: "Study plan not found",
      });

      return;
    }

    res.status(200).json({
      success: true,

      message: "Study notes saved",

      data: {
        ...plan.toObject(),

        progress:
          calculateDayProgress(plan),
      },
    });
  } catch (error) {
    next(error);
  }
};