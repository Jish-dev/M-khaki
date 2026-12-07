import { Router } from "express";

import {
  getLearningOverview,
  getAllProgress,
  getBookmarks,
  getContinueLearning,
  getSubjectProgress,
  getTopicProgress,
  startLearning,
  updateReadingProgress,
  updateLessonCompletion,
  updateBookmark,
} from "../controllers/learningController.js";

const router = Router();

// ========================================
// LEARNING OVERVIEW
// ========================================

router.get(
  "/overview",
  getLearningOverview
);

router.get(
  "/progress",
  getAllProgress
);

router.get(
  "/bookmarks",
  getBookmarks
);

router.get(
  "/continue",
  getContinueLearning
);

// ========================================
// SUBJECT PROGRESS
// ========================================

router.get(
  "/subject/:slug",
  getSubjectProgress
);

// ========================================
// TOPIC PROGRESS
// ========================================

router.get(
  "/topic/:topicId",
  getTopicProgress
);

router.post(
  "/topic/:topicId/start",
  startLearning
);

router.patch(
  "/topic/:topicId/progress",
  updateReadingProgress
);

router.patch(
  "/topic/:topicId/complete",
  updateLessonCompletion
);

router.patch(
  "/topic/:topicId/bookmark",
  updateBookmark
);

export default router;