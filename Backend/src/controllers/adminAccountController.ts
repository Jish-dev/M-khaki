import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  getAdminAccount,
  updateAdminProfile,
  changeAdminPassword,
  AdminAccountError,
} from "../services/adminAccountService.js";

import {
  updateAdminProfileSchema,
  changeAdminPasswordSchema,
} from "../validators/adminAccountValidator.js";

// ========================================
// GET ADMIN ACCOUNT
// ========================================

export async function getAccount(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const account = await getAdminAccount(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      data: account,
    });
  } catch (error) {
    if (error instanceof AdminAccountError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
}

// ========================================
// UPDATE ADMIN PROFILE
// ========================================

export async function updateProfile(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const result =
      updateAdminProfileSchema.safeParse(
        req.body
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid profile information.",

        errors: result.error.issues.map(
          (issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })
        ),
      });
    }

    const account = await updateAdminProfile(
      req.user.id,
      result.data
    );

    return res.status(200).json({
      success: true,
      message: "Admin profile updated successfully.",
      data: account,
    });
  } catch (error) {
    if (error instanceof AdminAccountError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
}

// ========================================
// CHANGE ADMIN PASSWORD
// PATCH /api/v1/admin/account/password
// ========================================

export async function changePassword(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // ----------------------------------------
    // VERIFY AUTHENTICATION
    // ----------------------------------------

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // ----------------------------------------
    // VERIFY ADMIN ROLE
    // ----------------------------------------

    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    // ----------------------------------------
    // VALIDATE REQUEST BODY
    // ----------------------------------------

    const result =
      changeAdminPasswordSchema.safeParse(
        req.body
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,

        message:
          "Invalid password information.",

        errors: result.error.issues.map(
          (issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })
        ),
      });
    }

    // ----------------------------------------
    // EXECUTE PASSWORD CHANGE
    // ----------------------------------------

    const passwordResult =
      await changeAdminPassword(
        req.user.id,
        result.data
      );

    // ----------------------------------------
    // PREVENT RESPONSE CACHING
    // ----------------------------------------

    res.setHeader(
      "Cache-Control",
      "no-store"
    );

    // ----------------------------------------
    // SUCCESS RESPONSE
    // ----------------------------------------

    return res.status(200).json({
      success: true,

      message:
        "Password changed successfully. Please log in again.",

      code: "PASSWORD_CHANGED",

      data: {
        account: passwordResult.account,

        passwordChangedAt:
          passwordResult.passwordChangedAt,

        requiresRelogin:
          passwordResult.requiresRelogin,
      },
    });
  } catch (error) {
    // ----------------------------------------
    // HANDLE ACCOUNT SERVICE ERRORS
    // ----------------------------------------

    if (error instanceof AdminAccountError) {
      return res.status(
        error.statusCode
      ).json({
        success: false,
        message: error.message,
      });
    }

    // ----------------------------------------
    // GLOBAL ERROR HANDLER
    // ----------------------------------------

    next(error);
  }
}