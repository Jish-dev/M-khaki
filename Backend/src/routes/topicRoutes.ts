import { Router } from "express";

import {
  getTopics,
  searchTopics,
  getTopicById,
} from "../controllers/topicController.js";

const router = Router();

// ========================================
// TOPIC ROUTES
// ========================================

router.get(
  "/",
  getTopics
);

router.get(
  "/search",
  searchTopics
);

router.get(
  "/:id",
  getTopicById
);

export default router;