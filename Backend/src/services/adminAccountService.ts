import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User, {
  type IUser,
} from "../models/User.js";

import type {
  UpdateAdminProfileInput,
  ChangeAdminPasswordInput,
} from "../validators/adminAccountValidator.js";

import {
  enforcePasswordPolicy,
} from "../utils/passwordPolicy.js";

import {
  SecuritySettingsError,
} from "./securitySettingsService.js";

// ========================================
// SERVICE ERROR
// ========================================

export class AdminAccountError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);

    this.name = "AdminAccountError";
  }
}

// ========================================
// SAFE ACCOUNT RESPONSE
// ========================================

function formatAdminAccount(user: IUser) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    profileImage: user.profileImage,
    isActive: user.isActive,

    lastLogin:
      user.lastLogin ?? null,

    passwordChangedAt:
      user.passwordChangedAt ?? null,

    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

// ========================================
// VALIDATE ADMIN ID
// ========================================

function validateAdminId(adminId: string) {
  if (!mongoose.isObjectIdOrHexString(adminId)) {
    throw new AdminAccountError(
      "Invalid admin account.",
      400
    );
  }
}

// ========================================
// GET ADMIN ACCOUNT
// ========================================

export async function getAdminAccount(
  adminId: string
) {
  validateAdminId(adminId);

  const admin = await User.findOne({
    _id: adminId,
    role: "admin",
    isActive: true,
  });

  if (!admin) {
    throw new AdminAccountError(
      "Admin account not found.",
      404
    );
  }

  return formatAdminAccount(admin);
}

// ========================================
// UPDATE ADMIN PROFILE
// ========================================

export async function updateAdminProfile(
  adminId: string,
  input: UpdateAdminProfileInput
) {
  validateAdminId(adminId);

  const admin = await User.findOne({
    _id: adminId,
    role: "admin",
    isActive: true,
  }).select("+password");

  if (!admin) {
    throw new AdminAccountError(
      "Admin account not found.",
      404
    );
  }

  const updates: {
    name?: string;
    email?: string;
  } = {};

  // ----------------------------------------
  // NAME UPDATE
  // ----------------------------------------

  if (
    input.name !== undefined &&
    input.name !== admin.name
  ) {
    updates.name = input.name;
  }

  // ----------------------------------------
  // EMAIL UPDATE
  // ----------------------------------------

  if (
    input.email !== undefined &&
    input.email !== admin.email
  ) {
    if (!input.currentPassword) {
      throw new AdminAccountError(
        "Current password is required to change email.",
        400
      );
    }

    const passwordValid =
      await admin.comparePassword(
        input.currentPassword
      );

    if (!passwordValid) {
      throw new AdminAccountError(
        "Current password is incorrect.",
        403
      );
    }

    const existingUser = await User.exists({
      email: input.email,
      _id: {
        $ne: admin._id,
      },
    });

    if (existingUser) {
      throw new AdminAccountError(
        "This email address is already in use.",
        409
      );
    }

    updates.email = input.email;
  }

  // ----------------------------------------
  // NO CHANGES
  // ----------------------------------------

  if (Object.keys(updates).length === 0) {
    return formatAdminAccount(admin);
  }

  // ----------------------------------------
  // ATOMIC PROFILE UPDATE
  // ----------------------------------------

  try {
    const updatedAdmin =
      await User.findOneAndUpdate(
        {
          _id: admin._id,
          role: "admin",
          isActive: true,
          updatedAt: admin.updatedAt,
          ...(updates.email !== undefined
            ? { password: admin.password }
            : {}),
        },
        {
          $set: updates,
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!updatedAdmin) {
      throw new AdminAccountError(
        "Account details have changed. Refresh and try again.",
        409
      );
    }

    return formatAdminAccount(updatedAdmin);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AdminAccountError(
        "This email address is already in use.",
        409
      );
    }

    throw error;
  }
}

// ========================================
// CHANGE ADMIN PASSWORD
// ========================================

export async function changeAdminPassword(
  adminId: string,
  input: ChangeAdminPasswordInput
) {
  // ----------------------------------------
  // VALIDATE ADMIN ID
  // ----------------------------------------

  validateAdminId(adminId);

  // ----------------------------------------
  // FIND ADMIN ACCOUNT
  // ----------------------------------------

  const admin = await User.findOne({
    _id: adminId,
    role: "admin",
    isActive: true,
  }).select("+password");

  if (!admin) {
    throw new AdminAccountError(
      "Admin account not found.",
      404
    );
  }

  // ----------------------------------------
  // VALIDATE PASSWORD SIZE
  // ----------------------------------------

  if (
    Buffer.byteLength(
      input.currentPassword,
      "utf8"
    ) > 72 ||
    Buffer.byteLength(
      input.newPassword,
      "utf8"
    ) > 72
  ) {
    throw new AdminAccountError(
      "Password exceeds the maximum supported length.",
      400
    );
  }

  try {
    await enforcePasswordPolicy(
      input.newPassword
    );
  } catch (error) {
    if (error instanceof SecuritySettingsError) {
      throw new AdminAccountError(
        error.message,
        error.statusCode
      );
    }

    throw error;
  }
  // ----------------------------------------
  // VERIFY CURRENT PASSWORD
  // ----------------------------------------

  const currentPasswordValid =
    await admin.comparePassword(
      input.currentPassword
    );

  if (!currentPasswordValid) {
    throw new AdminAccountError(
      "Current password is incorrect.",
      403
    );
  }

  // ----------------------------------------
  // PREVENT CURRENT PASSWORD REUSE
  // ----------------------------------------

  const isSamePassword =
    await bcrypt.compare(
      input.newPassword,
      admin.password
    );

  if (isSamePassword) {
    throw new AdminAccountError(
      "New password must be different from your current password.",
      400
    );
  }

  // ----------------------------------------
  // VALIDATE TOKEN VERSION
  // ----------------------------------------

  const currentTokenVersion =
    admin.tokenVersion ?? 0;

  if (
    !Number.isSafeInteger(
      currentTokenVersion
    ) ||
    currentTokenVersion < 0 ||
    currentTokenVersion >=
    Number.MAX_SAFE_INTEGER
  ) {
    throw new AdminAccountError(
      "Invalid account security configuration.",
      500
    );
  }

  // ----------------------------------------
  // HASH NEW PASSWORD
  // ----------------------------------------

  const salt = await bcrypt.genSalt(12);

  const hashedPassword =
    await bcrypt.hash(
      input.newPassword,
      salt
    );

  // ----------------------------------------
  // PASSWORD CHANGE TIMESTAMP
  // ----------------------------------------

  const passwordChangedAt = new Date();

  // ----------------------------------------
  // ATOMIC PASSWORD UPDATE
  // ----------------------------------------

  const updatedAdmin =
    await User.findOneAndUpdate(
      {
        _id: admin._id,

        role: "admin",

        isActive: true,

        password: admin.password,

        email: admin.email,

        ...(currentTokenVersion === 0
          ? {
            $or: [
              {
                tokenVersion: 0,
              },
              {
                tokenVersion: {
                  $exists: false,
                },
              },
            ],
          }
          : {
            tokenVersion:
              currentTokenVersion,
          }),
      },
      {
        $set: {
          password: hashedPassword,

          passwordChangedAt,
        },

        $inc: {
          tokenVersion: 1,
        },
      },
      {
        returnDocument: "after",

        runValidators: true,
      }
    );

  // ----------------------------------------
  // CONCURRENT UPDATE PROTECTION
  // ----------------------------------------

  if (!updatedAdmin) {
    throw new AdminAccountError(
      "Account security details have changed. Please log in again and retry.",
      409
    );
  }

  // ----------------------------------------
  // SAFE SUCCESS RESPONSE
  // ----------------------------------------

  return {
    account: formatAdminAccount(
      updatedAdmin
    ),

    passwordChangedAt:
      updatedAdmin.passwordChangedAt ??
      passwordChangedAt,

    requiresRelogin: true,
  };
}