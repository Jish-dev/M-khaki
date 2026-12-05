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
    .max(128),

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

    const passwordValid =
      await user.comparePassword(password);

    if (!passwordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });

      return;
    }

    user.lastLogin = new Date();

    await user.save();

    const token = generateToken(
      String(user._id),
      user.role
    );

    res.status(200).json({
      success: true,
      message: "Login successful",

      token,

      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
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
    const user = await User.findById(
      req.user?.id
    );

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });

      return;
    }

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