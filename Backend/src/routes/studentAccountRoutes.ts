
import { Router } from "express";

import rateLimit from "express-rate-limit";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getAccount,
  updateProfile,
  updateStatus,
  resetPassword,
} from "../controllers/studentAccountController.js";

const router = Router();

// ========================================
// ADMIN AUTHENTICATION
// ========================================

router.use(
  protect,
  adminOnly
);

// ========================================
// DISABLE RESPONSE CACHING
// ========================================

router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  next();
});

// ========================================
// PROFILE UPDATE RATE LIMITER
// ========================================

const profileUpdateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 10,

  standardHeaders: true,

  legacyHeaders: false,

  keyGenerator: (req) =>
    `student-profile:${req.user!.id}`,

  message: {
    success: false,

    code: "PROFILE_RATE_LIMIT_EXCEEDED",

    message:
      "Too many student profile update attempts. Please try again after 15 minutes.",
  },
});

// ========================================
// SENSITIVE OPERATIONS RATE LIMITER
// ========================================

const sensitiveOperationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 5,

  standardHeaders: true,

  legacyHeaders: false,

  keyGenerator: (req) =>
    `student-sensitive:${req.user!.id}`,

  message: {
    success: false,

    code: "STUDENT_SECURITY_RATE_LIMIT_EXCEEDED",

    message:
      "Too many sensitive account operations. Please try again after 15 minutes.",
  },
});

// ========================================
// GET STUDENT ACCOUNT
// ========================================

router.get(
  "/",
  getAccount
);

// ========================================
// UPDATE STUDENT PROFILE
// ========================================

router.patch(
  "/profile",
  profileUpdateLimiter,
  (req, res, next) => {
    // Email updates require password
    // verification and share the sensitive
    // operation rate limit.

    if (req.body?.email !== undefined) {
      return sensitiveOperationLimiter(
        req,
        res,
        next
      );
    }

    return next();
  },
  updateProfile
);

// ========================================
// UPDATE STUDENT ACCOUNT STATUS
// ========================================

router.patch(
  "/status",
  sensitiveOperationLimiter,
  updateStatus
);

// ========================================
// RESET STUDENT PASSWORD
// ========================================

router.patch(
  "/password",
  sensitiveOperationLimiter,
  resetPassword
);

export default router;
