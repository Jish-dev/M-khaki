
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  getStudentAccount,
  updateStudentProfile,
  updateStudentStatus,
  resetStudentPassword,
  StudentAccountError,
} from "../services/studentAccountService.js";

import {
  updateStudentProfileSchema,
  updateStudentStatusSchema,
  resetStudentPasswordSchema,
} from "../validators/studentAccountValidator.js";

// ========================================
// ERROR HANDLER
// ========================================

function handleStudentAccountError(
  error: unknown,
  res: Response,
  next: NextFunction
) {
  if (error instanceof StudentAccountError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  return next(error);
}

// ========================================
// GET STUDENT ACCOUNT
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

    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Administrator access required.",
      });
    }

    const account = await getStudentAccount();

    return res.status(200).json({
      success: true,
      data: account,
    });
  } catch (error) {
    return handleStudentAccountError(
      error,
      res,
      next
    );
  }
}

// ========================================
// UPDATE STUDENT PROFILE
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

    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Administrator access required.",
      });
    }

    const result =
      updateStudentProfileSchema.safeParse(
        req.body
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,

        message: "Invalid student profile information.",

        errors: result.error.issues.map(
          (issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })
        ),
      });
    }

    const account = await updateStudentProfile(
      req.user.id,
      result.data
    );

    return res.status(200).json({
      success: true,

      message:
        "Student profile updated successfully.",

      data: account,
    });
  } catch (error) {
    return handleStudentAccountError(
      error,
      res,
      next
    );
  }
}

// ========================================
// UPDATE STUDENT ACCOUNT STATUS
// ========================================

export async function updateStatus(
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

    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Administrator access required.",
      });
    }

    const result =
      updateStudentStatusSchema.safeParse(
        req.body
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,

        message: "Invalid account status information.",

        errors: result.error.issues.map(
          (issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })
        ),
      });
    }

    const data = await updateStudentStatus(
      req.user.id,
      result.data
    );

    const message = !data.statusChanged
      ? "Student account status is already up to date."
      : data.account.isActive
        ? "Student account activated successfully."
        : "Student account deactivated successfully.";

    return res.status(200).json({
      success: true,

      message,

      code: !data.statusChanged
        ? "STATUS_UNCHANGED"
        : data.account.isActive
          ? "STUDENT_ACTIVATED"
          : "STUDENT_DEACTIVATED",

      data,
    });
  } catch (error) {
    return handleStudentAccountError(
      error,
      res,
      next
    );
  }
}

// ========================================
// RESET STUDENT PASSWORD
// ========================================

export async function resetPassword(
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

    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Administrator access required.",
      });
    }

    const result =
      resetStudentPasswordSchema.safeParse(
        req.body
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,

        message: "Invalid password reset information.",

        errors: result.error.issues.map(
          (issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })
        ),
      });
    }

    const data = await resetStudentPassword(
      req.user.id,
      result.data
    );

    return res.status(200).json({
      success: true,

      message:
        "Student password reset successfully. The student must log in again.",

      code: "STUDENT_PASSWORD_RESET",

      data,
    });
  } catch (error) {
    return handleStudentAccountError(
      error,
      res,
      next
    );
  }
}
