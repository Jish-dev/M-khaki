
import { Router } from "express";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getSourceOverview,
  getSources,
  getSourceById,
  createSource,
  updateSource,
  verifySource,
  updateSourceStatus,
  getAISources,
} from "../controllers/sourceController.js";

const router = Router();

// ========================================
// ADMIN SECURITY
// ========================================

router.use(protect, adminOnly);

// ========================================
// OVERVIEW
// ========================================

router.get(
  "/overview",
  getSourceOverview
);

// ========================================
// AI SOURCE SELECTION
// ========================================

router.post(
  "/ai-selection",
  getAISources
);

// ========================================
// SOURCE MANAGEMENT
// ========================================

router
  .route("/")
  .get(getSources)
  .post(createSource);

router
  .route("/:id")
  .get(getSourceById)
  .patch(updateSource);

// ========================================
// VERIFICATION
// ========================================

router.patch(
  "/:id/verification",
  verifySource
);

// ========================================
// ARCHIVE / RESTORE
// ========================================

router.patch(
  "/:id/status",
  updateSourceStatus
);

export default router;
