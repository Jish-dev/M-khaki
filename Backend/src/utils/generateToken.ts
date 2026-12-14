import jwt from "jsonwebtoken";


import type {
UserRole,
} from "../models/User.js";

import {
getSecuritySettings,
} from "../services/securitySettingsService.js";

export interface AuthTokenPayload {
id: string;
role: UserRole;
tokenVersion: number;
}

export const generateToken = async (
userId: string,
role: UserRole,
tokenVersion: number
): Promise<string> => {
const secret = process.env.JWT_SECRET;

if (!secret) {
throw new Error(
"JWT_SECRET is not configured"
);
}

if (
!Number.isSafeInteger(tokenVersion) ||
tokenVersion < 0
) {
throw new Error(
"Invalid authentication token version"
);
}

const settings = await getSecuritySettings();

const expiresIn =
settings.sessionHours * 60 * 60;

return jwt.sign(
{
id: userId,
role,
tokenVersion,
},
secret,
{
expiresIn,
algorithm: "HS256",
issuer: "mission-khaki",
}
);
};