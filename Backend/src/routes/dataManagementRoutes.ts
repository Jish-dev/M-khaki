import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getOverview,
  getCollections,
  downloadContent,
  downloadConfiguration,
} from "../controllers/dataManagementController.js";

const router = Router();

// ========================================
// ADMIN PROTECTION
// ========================================

router.use(protect, adminOnly);

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

// ========================================
// RATE LIMITS
// ========================================

const statisticsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many database statistics requests.",
  },
});

const exportLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Export limit reached. Try again later.",
  },
});

// ========================================
// STATISTICS ROUTES
// ========================================

router.get(
  "/overview",
  statisticsLimiter,
  getOverview
);

router.get(
  "/collections",
  statisticsLimiter,
  getCollections
);

// ========================================
// EXPORT ROUTES
// ========================================

router.get(
  "/export/content",
  exportLimiter,
  downloadContent
);

router.get(
  "/export/configuration",
  exportLimiter,
  downloadConfiguration
);

export default router;