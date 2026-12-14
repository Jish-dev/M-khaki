
import { Router } from "express";

import rateLimit from "express-rate-limit";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getMissionConfiguration,
  updateMissionConfiguration,
} from "../controllers/missionSettingsController.js";

const router = Router();

// ========================================
// AUTHENTICATION & AUTHORIZATION
// ========================================

router.use(
  protect,
  adminOnly
);

// ========================================
// CACHE CONTROL
// ========================================

router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  next();
});

// ========================================
// UPDATE RATE LIMITER
// ========================================

const missionSettingsUpdateLimiter =
  rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 20,

    standardHeaders: true,

    legacyHeaders: false,

    keyGenerator: (req) =>
      `mission-settings:${
        req.user?.id ?? "unknown"
      }`,

    message: {
      success: false,

      code: "RATE_LIMIT_EXCEEDED",

      message:
        "Too many configuration updates. Please try again later.",
    },
  });

// ========================================
// ROUTES
// ========================================

router.get(
  "/",
  getMissionConfiguration
);

router.patch(
  "/",

  missionSettingsUpdateLimiter,

  updateMissionConfiguration
);

export default router;
