
import { Router } from "express";

import {
  getPlatformConfig,
} from "../controllers/publicPlatformController.js";

const router = Router();

// ========================================
// PUBLIC READ-ONLY CONFIGURATION
// ========================================

router.get(
  "/config",

  getPlatformConfig
);

export default router;
