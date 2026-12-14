
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User, {
  type IUser,
} from "../models/User.js";

import type {
  UpdateStudentProfileInput,
  UpdateStudentStatusInput,
  ResetStudentPasswordInput,
} from "../validators/studentAccountValidator.js";

import {
  enforcePasswordPolicy,
} from "../utils/passwordPolicy.js";

import {
  SecuritySettingsError,
} from "./securitySettingsService.js";

// ========================================
// SERVICE ERROR
// ========================================

export class StudentAccountError extends Error {
  public readonly statusCode: number;

  constructor(
    message: string,
    statusCode = 400
  ) {
    super(message);

    this.name = "StudentAccountError";
    this.statusCode = statusCode;
  }
}

// ========================================
// FORMAT STUDENT ACCOUNT
// ========================================

function formatStudentAccount(user: IUser) {
  return {
    id: String(user._id),

    name: user.name,

    email: user.email,

    role: user.role,

    profileImage: user.profileImage,

    isActive: user.isActive,

    lastLogin: user.lastLogin ?? null,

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
  if (
    !mongoose.isObjectIdOrHexString(adminId)
  ) {
    throw new StudentAccountError(
      "Invalid administrator ID.",
      400
    );
  }
}

// ========================================
// VERIFY ADMIN ACCOUNT
// ========================================

async function getActiveAdmin(
  adminId: string
) {
  validateAdminId(adminId);

  const admin = await User.findOne({
    _id: adminId,
    role: "admin",
    isActive: true,
  }).select("+password");

  if (!admin) {
    throw new StudentAccountError(
      "Administrator account is unavailable.",
      403
    );
  }

  return admin;
}

// ========================================
// VERIFY ADMIN PASSWORD
// ========================================

async function verifyAdminPassword(
  adminId: string,
  password: string
) {
  if (
    !password ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new StudentAccountError(
      "Invalid administrator password.",
      400
    );
  }

  const admin = await getActiveAdmin(adminId);

  const isValid =
    await admin.comparePassword(password);

  if (!isValid) {
    throw new StudentAccountError(
      "Administrator password is incorrect.",
      403
    );
  }

  return admin;
}

// ========================================
// FIND SINGLE STUDENT ACCOUNT
// ========================================

async function findStudentAccount(
  includePassword = false
) {
  const query = User.find({
    role: "student",
  }).limit(2);

  if (includePassword) {
    query.select("+password");
  }

  const students = await query.exec();

  if (students.length === 0) {
    throw new StudentAccountError(
      "Student account was not found.",
      404
    );
  }

  if (students.length > 1) {
    throw new StudentAccountError(
      "Multiple student accounts detected. Single-student configuration is required.",
      409
    );
  }

  return students[0]!;
}

// ========================================
// TOKEN VERSION VALIDATION
// ========================================

function getTokenVersion(user: IUser) {
  const version = user.tokenVersion ?? 0;

  if (
    !Number.isSafeInteger(version) ||
    version < 0 ||
    version >= Number.MAX_SAFE_INTEGER
  ) {
    throw new StudentAccountError(
      "Invalid account session configuration.",
      500
    );
  }

  return version;
}

// ========================================
// TOKEN VERSION FILTER
// ========================================

function getTokenVersionFilter(
  version: number
) {
  // Support existing accounts created
  // before tokenVersion was introduced.

  if (version === 0) {
    return {
      $or: [
        { tokenVersion: 0 },
        {
          tokenVersion: {
            $exists: false,
          },
        },
      ],
    };
  }

  return {
    tokenVersion: version,
  };
}

// ========================================
// GET STUDENT ACCOUNT
// ========================================

export async function getStudentAccount() {
  const student =
    await findStudentAccount();

  return formatStudentAccount(student);
}

// ========================================
// UPDATE STUDENT PROFILE
// ========================================

export async function updateStudentProfile(
  adminId: string,
  input: UpdateStudentProfileInput
) {
  await getActiveAdmin(adminId);

  const student =
    await findStudentAccount();

  const updates: {
    name?: string;
    email?: string;
  } = {};

  // ----------------------------------------
  // UPDATE NAME
  // ----------------------------------------

  if (
    input.name !== undefined &&
    input.name !== student.name
  ) {
    updates.name = input.name;
  }

  // ----------------------------------------
  // UPDATE EMAIL
  // ----------------------------------------

  const isEmailChanged =
    input.email !== undefined &&
    input.email !== student.email;

  if (isEmailChanged) {
    if (!input.adminPassword) {
      throw new StudentAccountError(
        "Administrator password is required to update the student email.",
        400
      );
    }

    await verifyAdminPassword(
      adminId,
      input.adminPassword
    );

    const existingUser =
      await User.exists({
        email: input.email,

        _id: {
          $ne: student._id,
        },
      });

    if (existingUser) {
      throw new StudentAccountError(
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
    return formatStudentAccount(student);
  }

  // ----------------------------------------
  // ATOMIC PROFILE UPDATE
  // ----------------------------------------

  const version = getTokenVersion(student);

  try {
    const updatedStudent =
      await User.findOneAndUpdate(
        {
          _id: student._id,

          role: "student",

          updatedAt: student.updatedAt,

          ...getTokenVersionFilter(version),
        },
        {
          $set: updates,

          ...(isEmailChanged
            ? {
              $inc: {
                tokenVersion: 1,
              },
            }
            : {}),
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!updatedStudent) {
      throw new StudentAccountError(
        "Student account has changed. Refresh and try again.",
        409
      );
    }

    return formatStudentAccount(
      updatedStudent
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new StudentAccountError(
        "This email address is already in use.",
        409
      );
    }

    throw error;
  }
}

// ========================================
// UPDATE STUDENT ACCOUNT STATUS
// ========================================

export async function updateStudentStatus(
  adminId: string,
  input: UpdateStudentStatusInput
) {
  await verifyAdminPassword(
    adminId,
    input.adminPassword
  );

  const student =
    await findStudentAccount();

  // ----------------------------------------
  // NO STATUS CHANGE
  // ----------------------------------------

  if (student.isActive === input.isActive) {
    return {
      account: formatStudentAccount(student),

      sessionsRevoked: false,

      statusChanged: false,
    };
  }

  const version = getTokenVersion(student);

  // ----------------------------------------
  // UPDATE STATUS AND REVOKE SESSIONS
  // ----------------------------------------

  const updatedStudent =
    await User.findOneAndUpdate(
      {
        _id: student._id,

        role: "student",

        isActive: student.isActive,

        updatedAt: student.updatedAt,

        ...getTokenVersionFilter(version),
      },
      {
        $set: {
          isActive: input.isActive,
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

  if (!updatedStudent) {
    throw new StudentAccountError(
      "Student account has changed. Refresh and try again.",
      409
    );
  }

  return {
    account: formatStudentAccount(
      updatedStudent
    ),

    sessionsRevoked: true,

    statusChanged: true,
  };
}

// ========================================
// RESET STUDENT PASSWORD
// ========================================

export async function resetStudentPassword(
  adminId: string,
  input: ResetStudentPasswordInput
) {
  const admin = await verifyAdminPassword(
    adminId,
    input.adminPassword
  );

  try {
    await enforcePasswordPolicy(
      input.newPassword
    );
  } catch (error) {
    if (error instanceof SecuritySettingsError) {
      throw new StudentAccountError(
        error.message,
        error.statusCode
      );
    }

    throw error;
  }

  const student =
    await findStudentAccount(true);

  // ----------------------------------------
  // PASSWORD SAFETY CHECK
  // ----------------------------------------

  if (
    Buffer.byteLength(
      input.newPassword,
      "utf8"
    ) > 72
  ) {
    throw new StudentAccountError(
      "Password exceeds the maximum supported length.",
      400
    );
  }

  // ----------------------------------------
  // PREVENT ADMIN PASSWORD REUSE
  // ----------------------------------------

  const matchesAdminPassword =
    await bcrypt.compare(
      input.newPassword,
      admin.password
    );

  if (matchesAdminPassword) {
    throw new StudentAccountError(
      "Student password must differ from the administrator password.",
      400
    );
  }

  // ----------------------------------------
  // PREVENT CURRENT PASSWORD REUSE
  // ----------------------------------------

  const matchesCurrentPassword =
    await student.comparePassword(
      input.newPassword
    );

  if (matchesCurrentPassword) {
    throw new StudentAccountError(
      "New password must differ from the current student password.",
      400
    );
  }

  const version = getTokenVersion(student);

  // ----------------------------------------
  // HASH NEW PASSWORD
  // ----------------------------------------

  const salt = await bcrypt.genSalt(12);

  const hashedPassword = await bcrypt.hash(
    input.newPassword,
    salt
  );

  const passwordChangedAt = new Date();

  // ----------------------------------------
  // ATOMIC PASSWORD RESET
  // ----------------------------------------

  const updatedStudent =
    await User.findOneAndUpdate(
      {
        _id: student._id,

        role: "student",

        password: student.password,

        updatedAt: student.updatedAt,

        ...getTokenVersionFilter(version),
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

  if (!updatedStudent) {
    throw new StudentAccountError(
      "Student account has changed. Refresh and try again.",
      409
    );
  }

  return {
    account: formatStudentAccount(
      updatedStudent
    ),

    passwordChangedAt:
      updatedStudent.passwordChangedAt ??
      passwordChangedAt,

    sessionsRevoked: true,

    requiresRelogin: true,
  };
}
