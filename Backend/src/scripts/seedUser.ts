import "dotenv/config";

import mongoose from "mongoose";

import { z } from "zod";

import User, {
  type UserRole,
} from "../models/User.js";

import {
  connectDB,
} from "../config/db.js";

const accountSchema = z.object({
  name: z.string().trim().min(1).max(100),

  email: z
    .string()
    .trim()
    .email()
    .transform((value) =>
      value.toLowerCase()
    ),

  password: z.string().min(12).refine(
    (value) =>
      Buffer.byteLength(value, "utf8") <= 72,
    "Password must not exceed 72 bytes"
  ),

  role: z.enum(["admin", "student"]),
});

interface AccountData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

const createAccount = async (
  data: AccountData
) => {
  const existingUser = await User.findOne({
    email: data.email,
  });

  if (existingUser) {
    if (existingUser.role !== data.role) {
      throw new Error(
        `Role conflict for ${data.email}`
      );
    }

    console.log(
      `${data.role.toUpperCase()} account already exists`
    );

    return;
  }

  await User.create({
    name: data.name,
    email: data.email,
    password: data.password,
    role: data.role,
    isActive: true,
  });

  console.log(
    `${data.role.toUpperCase()} account created successfully`
  );

  console.log(`Email: ${data.email}`);
};

const seedUsers = async () => {
  try {
    const admin = accountSchema.parse({
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      role: "admin",
    });

    const student = accountSchema.parse({
      name: process.env.STUDENT_NAME,
      email: process.env.STUDENT_EMAIL,
      password: process.env.STUDENT_PASSWORD,
      role: "student",
    });

    if (admin.email === student.email) {
      throw new Error(
        "Admin and student emails must be different"
      );
    }

    if (admin.password === student.password) {
      throw new Error(
        "Use different passwords for both accounts"
      );
    }

    await connectDB();

    await User.init();

    console.log("");
    console.log("============================");
    console.log(" MISSION KHAKI ACCOUNT SETUP");
    console.log("============================");

    await createAccount(admin);
    await createAccount(student);

    console.log("============================");
    console.log(" Account setup completed");
    console.log("============================");
  } catch (error) {
    console.error(
      "Account setup failed:",
      error instanceof Error
        ? error.message
        : "Unknown error"
    );

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

void seedUsers();