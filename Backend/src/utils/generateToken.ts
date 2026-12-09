import jwt, {
  type SignOptions,
} from "jsonwebtoken";

import type {
  UserRole,
} from "../models/User.js";

// ========================================
// AUTH TOKEN PAYLOAD
// ========================================

export interface AuthTokenPayload {
  id: string;
  role: UserRole;
  tokenVersion: number;
}

// ========================================
// GENERATE JWT TOKEN
// ========================================

export const generateToken = (
  userId: string,
  role: UserRole,
  tokenVersion: number
): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error(
      "JWT_SECRET is not configured"
    );
  }

  // ----------------------------------------
  // VALIDATE TOKEN VERSION
  // ----------------------------------------

  if (
    !Number.isSafeInteger(tokenVersion) ||
    tokenVersion < 0
  ) {
    throw new Error(
      "Invalid authentication token version"
    );
  }

  // ----------------------------------------
  // TOKEN EXPIRATION
  // ----------------------------------------

  const expiresIn = (
    process.env.JWT_EXPIRES_IN || "7d"
  ) as SignOptions["expiresIn"];

  // ----------------------------------------
  // SIGN JWT TOKEN
  // ----------------------------------------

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