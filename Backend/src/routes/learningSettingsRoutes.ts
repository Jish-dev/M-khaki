
import {
  Router,
  type RequestHandler,
} from "express";

import rateLimit from "express-rate-limit";

import {
  getLearningConfiguration,
  updateLearningConfiguration,
} from "../controllers/learningSettingsController.js";

// ========================================
// LEARNING SETTINGS ROUTER
// ========================================

export default function createLearningSettingsRoutes(
  protect: RequestHandler,

  adminOnly: RequestHandler
) {
  const router = Router();

  // ======================================
  // AUTHENTICATION & AUTHORIZATION
  // ======================================

  router.use(
    protect,
    adminOnly
  );

  // ======================================
  // CACHE CONTROL
  // ======================================

  router.use(
    (_req, res, next) => {
      res.set(
        "Cache-Control",
        "no-store"
      );

      next();
    }
  );

  // ======================================
  // UPDATE RATE LIMITER
  // ======================================

  const updateLimiter =
    rateLimit({
      windowMs:
        15 * 60 * 1000,

      limit: 20,

      standardHeaders: true,

      legacyHeaders: false,

      keyGenerator: (req) =>
        `learning-admin:${
          req.user?.id ?? "unknown"
        }`,

      message: {
        success: false,

        code: "RATE_LIMIT_EXCEEDED",

        message:
          "Too many configuration updates. Please try again later.",
      },
    });

  // ======================================
  // ROUTES
  // ======================================

  router.get(
    "/",

    getLearningConfiguration
  );

  router.patch(
    "/",

    updateLimiter,

    updateLearningConfiguration
  );

  return router;
}
