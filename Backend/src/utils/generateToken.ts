import jwt, {
  type SignOptions,
} from "jsonwebtoken";

import type {
  UserRole,
} from "../models/User.js";

export interface AuthTokenPayload {
  id: string;
  role: UserRole;
}

export const generateToken = (
  userId: string,
  role: UserRole
): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error(
      "JWT_SECRET is not configured"
    );
  }

  const expiresIn = (
    process.env.JWT_EXPIRES_IN || "7d"
  ) as SignOptions["expiresIn"];

  return jwt.sign(
    {
      id: userId,
      role,
    },
    secret,
    {
      expiresIn,
      algorithm: "HS256",
      issuer: "mission-khaki",
    }
  );
};