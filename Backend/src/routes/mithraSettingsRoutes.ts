
import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getMithraConfiguration,
  saveMithraConfiguration,
  testMithraConnection,
} from "../controllers/mithraSettingsController.js";

const router = Router();

router.use(protect, adminOnly);

router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  next();
});

const settingsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many configuration requests.",
  },
});

const connectionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Connection test limit reached.",
  },
});

router.get(
  "/",
  getMithraConfiguration
);

router.patch(
  "/",
  settingsLimiter,
  saveMithraConfiguration
);

router.post(
  "/test-connection",
  connectionLimiter,
  testMithraConnection
);

export default router;
