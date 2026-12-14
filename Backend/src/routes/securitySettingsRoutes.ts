import { Router } from "express";
import rateLimit from "express-rate-limit";


import {
protect,
adminOnly,
} from "../middleware/authMiddleware.js";

import {
getSecurityConfiguration,
saveSecurityConfiguration,
} from "../controllers/securitySettingsController.js";

const router = Router();

router.use(protect, adminOnly);

router.use((_req, res, next) => {
res.setHeader("Cache-Control", "no-store");
next();
});

const updateLimiter = rateLimit({
windowMs: 15 * 60 * 1000,
limit: 10,

standardHeaders: true,
legacyHeaders: false,

message: {
success: false,
message: "Too many security configuration requests.",
},
});

router.get(
"/",
getSecurityConfiguration
);

router.patch(
"/",
updateLimiter,
saveSecurityConfiguration
);

export default router;