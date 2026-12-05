import { Router } from "express";

import {
  getMissionPlans,
  getTodayPlan,
  getDayPlan,
  getMissionProgress,
  updateTaskStatus,
  updateStudyNotes,
} from "../controllers/missionController.js";

const router = Router();

// ========================================
// READ ROUTES
// ========================================

router.get(
  "/",
  getMissionPlans
);

router.get(
  "/today",
  getTodayPlan
);

router.get(
  "/progress",
  getMissionProgress
);

router.get(
  "/:day",
  getDayPlan
);

// ========================================
// UPDATE ROUTES
// ========================================

router.patch(
  "/:day/task/:taskId",
  updateTaskStatus
);

router.patch(
  "/:day/notes",
  updateStudyNotes
);

export default router;