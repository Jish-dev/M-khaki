import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getHealthReport,
} from "../controllers/systemHealthController.js";

const router = Router();

// ========================================
// ADMIN SECURITY
// ========================================

router.use(protect, adminOnly);

router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  next();
});

// ========================================
// HEALTH CHECK RATE LIMIT
// ========================================

const healthLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,

  standardHeaders: true,
  legacyHeaders: false,

  keyGenerator: (req) =>
    `system-health:${req.user!.id}`,

  message: {
    success: false,
    message:
      "Too many health checks. Try again later.",
  },
});

// ========================================
// ROUTES
// ========================================

router.get(
  "/",
  healthLimiter,
  getHealthReport
);

export default router;