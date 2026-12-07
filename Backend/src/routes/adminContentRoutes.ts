import { Router } from "express";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getAdminContentOverview,
  getAdminSubjects,
  getAdminSubjectById,
  createAdminSubject,
  updateAdminSubject,
  getAdminTopics,
  getAdminTopicById,
  createAdminTopic,
  updateAdminTopic,
  updateAdminLesson,
  verifyAdminTopic,
  publishAdminTopic,
  unpublishAdminTopic,
} from "../controllers/adminContentController.js";

const router = Router();

// ========================================
// ADMIN AUTHENTICATION
// ========================================

router.use(protect, adminOnly);

// ========================================
// DASHBOARD
// ========================================

router.get("/overview", getAdminContentOverview);

// ========================================
// SUBJECT MANAGEMENT
// ========================================

router.get("/subjects", getAdminSubjects);

router.post("/subjects", createAdminSubject);

router.get("/subjects/:id", getAdminSubjectById);

router.patch("/subjects/:id", updateAdminSubject);

// ========================================
// TOPIC MANAGEMENT
// ========================================

router.get("/topics", getAdminTopics);

router.post("/topics", createAdminTopic);

router.get("/topics/:id", getAdminTopicById);

router.patch("/topics/:id", updateAdminTopic);

// ========================================
// LESSON CONTENT
// ========================================

router.patch(
  "/topics/:id/content",
  updateAdminLesson
);

// ========================================
// VERIFICATION
// ========================================

router.patch(
  "/topics/:id/verification",
  verifyAdminTopic
);

// ========================================
// PUBLISHING
// ========================================

router.patch(
  "/topics/:id/publish",
  publishAdminTopic
);

router.patch(
  "/topics/:id/unpublish",
  unpublishAdminTopic
);

// ========================================
// EXPORT
// ========================================

export default router;