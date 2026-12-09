import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getAIStatus,
  generateAILesson,
} from "../controllers/aiController.js";

const router = Router();

router.use(protect, adminOnly);

// ========================================
// AI RATE LIMIT
// ========================================

const generationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,

    message:
      "AI generation limit reached. " +
      "Please try again later.",
  },
});

// ========================================
// ROUTES
// ========================================

router.get(
  "/status",
  getAIStatus
);

router.post(
  "/generate-lesson",
  generationLimiter,
  generateAILesson
);

export default router;