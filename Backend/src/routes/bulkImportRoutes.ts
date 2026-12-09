
import { Router } from "express";

import rateLimit from "express-rate-limit";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getImportTemplate,
  previewImport,
  executeImport,
} from "../controllers/bulkImportController.js";

const router = Router();

// ========================================
// ADMIN AUTHENTICATION
// ========================================

router.use(
  protect,
  adminOnly
);

// ========================================
// RATE LIMITERS
// ========================================

const previewLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 30,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,

    message:
      "Too many preview requests. Please try again later.",
  },
});

const importLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,

  max: 20,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,

    message:
      "Import request limit reached. Please try again later.",
  },
});

// ========================================
// ROUTES
// ========================================

router.get(
  "/template",
  getImportTemplate
);

router.post(
  "/preview",
  previewLimiter,
  previewImport
);

router.post(
  "/execute",
  importLimiter,
  executeImport
);

export default router;
