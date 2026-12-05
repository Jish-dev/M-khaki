import { Router } from "express";

import rateLimit from "express-rate-limit";

import {
  login,
  getMe,
} from "../controllers/authControls.js"

import {
  protect,
  adminOnly,
  studentOnly,
} from "../middleware/authMiddleware.js";

const router = Router();

// ========================================
// LOGIN RATE LIMIT
// ========================================

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,

  standardHeaders: true,
  legacyHeaders: false,

  skipSuccessfulRequests: true,

  message: {
    success: false,
    message:
      "Too many login attempts. Try again later.",
  },
});

// ========================================
// AUTH ROUTES
// ========================================

router.post(
  "/login",
  loginLimiter,
  login
);

router.get(
  "/me",
  protect,
  getMe
);

// ========================================
// ROLE VERIFICATION ROUTES
// ========================================

router.get(
  "/admin/check",
  protect,
  adminOnly,
  (_req, res) => {
    res.json({
      success: true,
      message: "Admin access granted",
    });
  }
);

router.get(
  "/student/check",
  protect,
  studentOnly,
  (_req, res) => {
    res.json({
      success: true,
      message: "Student access granted",
    });
  }
);

export default router;