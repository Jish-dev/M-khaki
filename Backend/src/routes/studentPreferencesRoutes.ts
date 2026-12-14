
import {
  Router,
  type RequestHandler,
} from "express";

import rateLimit from "express-rate-limit";

import {
  getPreferences,
  updatePreferences,
  getPolicy,
} from "../controllers/studentPreferencesController.js";

// ========================================
// STUDENT LEARNING ROUTER
// ========================================

export default function createStudentPreferencesRoutes(
  protect: RequestHandler,

  studentOnly: RequestHandler
) {
  const router = Router();

  // ======================================
  // STUDENT AUTHENTICATION
  // ======================================

  router.use(
    protect,
    studentOnly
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

      limit: 60,

      standardHeaders: true,

      legacyHeaders: false,

      keyGenerator: (req) =>
        `learning-student:${
          req.user?.id ?? "unknown"
        }`,

      message: {
        success: false,

        code: "RATE_LIMIT_EXCEEDED",

        message:
          "Too many preference updates. Please try again later.",
      },
    });

  // ======================================
  // STUDENT PREFERENCES
  // ======================================

  router.get(
    "/preferences/learning",

    getPreferences
  );

  router.patch(
    "/preferences/learning",

    updateLimiter,

    updatePreferences
  );

  // ======================================
  // EFFECTIVE LEARNING POLICY
  // ======================================

  router.get(
    "/learning/settings",

    getPolicy
  );

  return router;
}
