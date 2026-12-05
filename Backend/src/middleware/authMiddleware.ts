import type {
  Request,
  Response,
  NextFunction,
} from "express";

import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import User, {
  type UserRole,
} from "../models/User.js";

import type {
  AuthTokenPayload,
} from "../utils/generateToken.js";

// ========================================
// EXTEND EXPRESS REQUEST
// ========================================

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        name: string;
        email: string;
        role: UserRole;
      };
    }
  }
}

// ========================================
// PROTECT ROUTES
// ========================================

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authorization =
    req.headers.authorization;

  if (
    !authorization ||
    !authorization.startsWith("Bearer ")
  ) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });

    return;
  }

  const token = authorization
    .split(" ")[1];

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    next(
      new Error(
        "JWT_SECRET is not configured"
      )
    );

    return;
  }

  let decoded: AuthTokenPayload;

  try {
    const payload = jwt.verify(
      token,
      secret,
      {
        algorithms: ["HS256"],
        issuer: "mission-khaki",
      }
    );

    if (
      typeof payload === "string" ||
      typeof payload.id !== "string" ||
      !mongoose.isValidObjectId(payload.id)
    ) {
      throw new Error("Invalid token");
    }

    decoded = payload as AuthTokenPayload;
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired session",
    });

    return;
  }

  try {
    const user = await User.findById(
      decoded.id
    );

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "Account unavailable",
      });

      return;
    }

    req.user = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

// ========================================
// ROLE BASED ACCESS CONTROL
// ========================================

export const authorize = (
  ...roles: UserRole[]
) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "Access denied",
      });

      return;
    }

    next();
  };
};

export const adminOnly =
  authorize("admin");

export const studentOnly =
  authorize("student");