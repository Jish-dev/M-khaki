import { Router } from "express";

import rateLimit from "express-rate-limit";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getAccount,
  updateProfile,
  changePassword,
} from "../controllers/adminAccountController.js";

const router = Router();

// ========================================
// AUTHENTICATION & AUTHORIZATION
// ========================================

router.use(protect, adminOnly);

// ========================================
// PREVENT ACCOUNT RESPONSE CACHING
// ========================================

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");

  next();
});

// ========================================
// PROFILE UPDATE RATE LIMIT
// ========================================

const profileUpdateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 10,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many profile update attempts. Please try again later.",
  },
});

// ========================================
// PASSWORD CHANGE RATE LIMIT
// ========================================

const passwordChangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 5,

  standardHeaders: true,
  legacyHeaders: false,

  keyGenerator: (req) => {
    return `admin-password:${req.user!.id}`;
  },

  message: {
    success: false,

    code: "PASSWORD_RATE_LIMIT_EXCEEDED",

    message:
      "Too many password change attempts. Please try again after 15 minutes.",
  },
});

// ========================================
// GET ADMIN ACCOUNT
// ========================================

router.get(
  "/",
  getAccount
);

// ========================================
// UPDATE ADMIN PROFILE
// ========================================

router.patch(
  "/profile",
  profileUpdateLimiter,
  updateProfile
);

// ========================================
// CHANGE ADMIN PASSWORD
// ========================================

router.patch(
  "/password",
  passwordChangeLimiter,
  changePassword
);

export default router;