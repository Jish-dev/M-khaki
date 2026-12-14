import { Router } from "express";

import rateLimit from "express-rate-limit";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getOverview,
  getLogs,
  getLog,
  downloadLogs,
} from "../controllers/auditLogController.js";

const router = Router();

router.use(protect, adminOnly);

router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  next();
});

// ========================================
// RATE LIMITS
// ========================================

const readLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 120,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,

    message:
      "Too many audit requests.",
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
      "Audit export limit reached.",
  },
});

// ========================================
// READ-ONLY ROUTES
// ========================================

router.get(
  "/overview",
  readLimiter,
  getOverview
);

router.get(
  "/logs",
  readLimiter,
  getLogs
);

router.get(
  "/logs/:id",
  readLimiter,
  getLog
);

router.get(
  "/export",
  exportLimiter,
  downloadLogs
);

export default router;