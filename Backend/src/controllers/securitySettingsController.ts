import type {
  Request,
  Response,
  NextFunction,
} from "express";


import { ZodError } from "zod";

import {
getSecuritySettings,
updateSecuritySettings,
formatSecuritySettings,
SecuritySettingsError,
} from "../services/securitySettingsService.js";

export async function getSecurityConfiguration(
_req: Request,
res: Response,
next: NextFunction
) {
try {
const settings = await getSecuritySettings();

return res.json({
success: true,
data: formatSecuritySettings(settings),
});
} catch (error) {
next(error);
}
}

export async function saveSecurityConfiguration(
req: Request,
res: Response,
next: NextFunction
) {
try {
if (!req.user || req.user.role !== "admin") {
return res.status(403).json({
success: false,
message: "Administrator access required.",
});
}

const settings =
await updateSecuritySettings(
req.body,
req.user.id
);

return res.json({
success: true,
message: "Security configuration updated.",
data: formatSecuritySettings(settings),
});
} catch (error) {
if (error instanceof ZodError) {
return res.status(400).json({
success: false,
message: "Invalid security configuration.",
errors: error.issues.map((issue) => ({
field: issue.path.join("."),
message: issue.message,
})),
});
}

if (error instanceof SecuritySettingsError) {
return res.status(error.statusCode).json({
success: false,
message: error.message,
});
}

next(error);
}
}