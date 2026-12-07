import { Router } from "express";

import {
  getSubjects,
  getSubjectBySlug,
  getSubjectTopics,
} from "../controllers/subjectController.js";

const router = Router();

// ========================================
// SUBJECT ROUTES
// ========================================

router.get(
  "/",
  getSubjects
);

router.get(
  "/:slug/topics",
  getSubjectTopics
);

router.get(
  "/:slug",
  getSubjectBySlug
);

export default router;