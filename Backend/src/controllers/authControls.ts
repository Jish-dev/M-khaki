import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { z } from "zod";

import User from "../models/User.js";

import {
  generateToken,
} from "../utils/generateToken.js";

// ========================================
// LOGIN VALIDATION
// ========================================

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) =>
      value.toLowerCase()
    ),

  password: z
    .string()
    .min(1)
    .max(128)
    .refine(
      (value) =>
        Buffer.byteLength(value, "utf8") <= 72,
      "Password exceeds the maximum supported length."
    ),

  role: z.enum([
    "student",
    "admin",
  ]),
});

// ========================================
// LOGIN
// POST /api/v1/auth/login
// ========================================

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // ----------------------------------------
    // VALIDATE LOGIN REQUEST
    // ----------------------------------------

    const result = loginSchema.safeParse(
      req.body
    );

    if (!result.success) {
      res.status(400).json({
        success: false,
        message:
          "Please provide valid login details",
      });

      return;
    }

    const {
      email,
      password,
      role,
    } = result.data;

    // ----------------------------------------
    // FIND USER ACCOUNT
    // ----------------------------------------

    const user = await User.findOne({
      email,
    }).select("+password");

    if (
      !user ||
      !user.isActive ||
      user.role !== role
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });

      return;
    }

    // ----------------------------------------
    // VERIFY PASSWORD
    // ----------------------------------------

    const passwordValid =
      await user.comparePassword(password);

    if (!passwordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });

      return;
    }

    // ----------------------------------------
    // VALIDATE TOKEN VERSION
    // ----------------------------------------

    const tokenVersion =
      user.tokenVersion ?? 0;

    if (
      !Number.isSafeInteger(tokenVersion) ||
      tokenVersion < 0
    ) {
      next(
        new Error(
          "Invalid account token version"
        )
      );

      return;
    }

    // ----------------------------------------
    // UPDATE LAST LOGIN SECURELY
    // ----------------------------------------

    const authenticatedUser =
      await User.findOneAndUpdate(
        {
          _id: user._id,

          email: user.email,

          role: user.role,

          isActive: true,

          password: user.password,

          ...(tokenVersion === 0
            ? {
              $or: [
                { tokenVersion: 0 },
                {
                  tokenVersion: {
                    $exists: false,
                  },
                },
              ],
            }
            : {
              tokenVersion,
            }),
        },
        {
          $set: {
            lastLogin: new Date(),
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!authenticatedUser) {
      res.status(401).json({
        success: false,
        message:
          "Account details have changed. Please log in again.",
      });

      return;
    }

    // ----------------------------------------
    // GENERATE VERSIONED JWT TOKEN
    // ----------------------------------------

    const token = await generateToken(
      String(authenticatedUser._id),
      authenticatedUser.role,
      tokenVersion
    );

    // ========================================
    // AUDIT ACTOR
    // ========================================

    res.locals.auditActor = {
      id: String(authenticatedUser._id),
      role: authenticatedUser.role,
    };

    // ----------------------------------------
    // LOGIN RESPONSE
    // ----------------------------------------

    res.status(200).json({
      success: true,
      message: "Login successful",

      token,

      user: {
        id: String(authenticatedUser._id),
        name: authenticatedUser.name,
        email: authenticatedUser.email,
        role: authenticatedUser.role,
        profileImage:
          authenticatedUser.profileImage,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ========================================
// GET CURRENT USER
// GET /api/v1/auth/me
// ========================================

export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // ----------------------------------------
    // VALIDATE AUTHENTICATION
    // ----------------------------------------

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    // ----------------------------------------
    // GET CURRENT USER
    // ----------------------------------------

    const user = await User.findOne({
      _id: req.user.id,
      isActive: true,
      role: req.user.role,
    }).select(
      "name email role profileImage lastLogin"
    );

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });

      return;
    }

    // ----------------------------------------
    // SAFE USER RESPONSE
    // ----------------------------------------

    res.status(200).json({
      success: true,

      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    next(error);
  }
};