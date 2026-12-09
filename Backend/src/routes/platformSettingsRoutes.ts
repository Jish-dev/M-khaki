
import { Router } from "express";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

import {
  getAdminGeneralSettings,
  updateAdminGeneralSettings,
} from "../controllers/platformSettingsController.js";

const router = Router();

// ========================================
// ADMIN AUTHENTICATION
// ========================================

router.use(
  protect,
  adminOnly
);

// ========================================
// GENERAL SETTINGS
// ========================================

router.get(
  "/general",

  getAdminGeneralSettings
);

router.patch(
  "/general",

  updateAdminGeneralSettings
);

export default router;
