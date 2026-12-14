import { Router } from "express";
import type { RequestHandler } from "express";


import rateLimit from "express-rate-limit";

import {
login,
getMe,
} from "../controllers/authControls.js";

import {
protect,
adminOnly,
studentOnly,
} from "../middleware/authMiddleware.js";

import {
getSecuritySettings,
} from "../services/securitySettingsService.js";

const router = Router();

let currentLimiter: RequestHandler | null = null;
let currentWindowMs = 0;

const dynamicLoginLimiter: RequestHandler =
async (req, res, next) => {
try {
const settings =
await getSecuritySettings();

const windowMs =
settings.loginWindowMinutes * 60 * 1000;

if (
!currentLimiter ||
currentWindowMs !== windowMs
) {
currentLimiter = rateLimit({
windowMs,

limit: async () => {
const policy =
await getSecuritySettings();

return policy.maxLoginAttempts;
},

standardHeaders: true,
legacyHeaders: false,
skipSuccessfulRequests: true,

message: {
success: false,
message:
"Too many login attempts. Try again later.",
},
});

currentWindowMs = windowMs;
}

await currentLimiter(req, res, next);
} catch (error) {
next(error);
}
};

router.post(
"/login",
dynamicLoginLimiter,
login
);

router.get(
"/me",
protect,
getMe
);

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