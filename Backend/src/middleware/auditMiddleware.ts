import type {
  Request,
  Response,
  NextFunction,
} from "express";

import mongoose from "mongoose";

import type {
  AuditCategory,
} from "../models/AuditLog.js";

import {
  recordAuditLog,
} from "../services/auditLogService.js";

interface AuditRule {
  method: string;

  pattern: RegExp;

  category: AuditCategory;

  action: string;

  description: string;

  resourceType: string;
}

// ========================================
// RULE FACTORY
// ========================================

function rule(
  method: string,
  path: string,
  category: AuditCategory,
  action: string,
  description: string,
  resourceType: string
): AuditRule {
  return {
    method,

    pattern: new RegExp(
      "^" + path + "/?$",
      "i"
    ),

    category,
    action,
    description,
    resourceType,
  };
}

const ADMIN = "/api/v1/admin";
const SETTINGS = ADMIN + "/settings";
const ID = "([a-fA-F0-9]{24})";

// ========================================
// AUDIT ACTION MAPPING
// ========================================

const AUDIT_RULES: AuditRule[] = [
  // Authentication

  rule(
    "POST",
    "/api/v1/auth/login",
    "authentication",
    "LOGIN",
    "Login attempt",
    "User"
  ),

  // Admin account

  rule(
    "PATCH",
    ADMIN + "/account/profile",
    "account",
    "ADMIN_PROFILE_UPDATE",
    "Admin profile update",
    "User"
  ),

  rule(
    "PATCH",
    ADMIN + "/account/password",
    "account",
    "ADMIN_PASSWORD_CHANGE",
    "Admin password change",
    "User"
  ),

  // Subjects

  rule(
    "POST",
    ADMIN + "/content/subjects",
    "content",
    "SUBJECT_CREATE",
    "Subject creation",
    "Subject"
  ),

  rule(
    "PATCH",
    ADMIN + "/content/subjects/" + ID,
    "content",
    "SUBJECT_UPDATE",
    "Subject update",
    "Subject"
  ),

  // Topics

  rule(
    "POST",
    ADMIN + "/content/topics",
    "content",
    "TOPIC_CREATE",
    "Topic creation",
    "Topic"
  ),

  rule(
    "PATCH",
    ADMIN + "/content/topics/" + ID,
    "content",
    "TOPIC_UPDATE",
    "Topic update",
    "Topic"
  ),

  rule(
    "PATCH",
    ADMIN + "/content/topics/" + ID + "/content",
    "content",
    "LESSON_UPDATE",
    "Lesson content update",
    "Topic"
  ),

  rule(
    "PATCH",
    ADMIN + "/content/topics/" + ID + "/verification",
    "content",
    "TOPIC_VERIFICATION",
    "Topic verification update",
    "Topic"
  ),

  rule(
    "PATCH",
    ADMIN + "/content/topics/" + ID + "/publish",
    "content",
    "TOPIC_PUBLISH",
    "Lesson publishing",
    "Topic"
  ),

  rule(
    "PATCH",
    ADMIN + "/content/topics/" + ID + "/unpublish",
    "content",
    "TOPIC_UNPUBLISH",
    "Lesson unpublishing",
    "Topic"
  ),

  // Source library

  rule(
    "POST",
    ADMIN + "/sources",
    "source",
    "SOURCE_CREATE",
    "Source creation",
    "Source"
  ),

  rule(
    "PATCH",
    ADMIN + "/sources/" + ID,
    "source",
    "SOURCE_UPDATE",
    "Source update",
    "Source"
  ),

  rule(
    "PATCH",
    ADMIN + "/sources/" + ID + "/verification",
    "source",
    "SOURCE_VERIFICATION",
    "Source verification update",
    "Source"
  ),

  rule(
    "PATCH",
    ADMIN + "/sources/" + ID + "/status",
    "source",
    "SOURCE_STATUS_UPDATE",
    "Source status update",
    "Source"
  ),

  // Bulk import

  rule(
    "POST",
    ADMIN + "/import/execute",
    "import",
    "BULK_IMPORT_EXECUTE",
    "Bulk import execution",
    "Topic"
  ),

  // Mithra AI

  rule(
    "POST",
    ADMIN + "/ai/generate-lesson",
    "ai",
    "AI_LESSON_GENERATE",
    "Mithra AI lesson generation",
    "Topic"
  ),

  // Global settings

  rule(
    "PATCH",
    SETTINGS + "/general",
    "settings",
    "GENERAL_SETTINGS_UPDATE",
    "General settings update",
    "PlatformSettings"
  ),

  rule(
    "PATCH",
    SETTINGS + "/mission",
    "settings",
    "MISSION_SETTINGS_UPDATE",
    "Mission configuration update",
    "MissionSettings"
  ),

  rule(
    "PATCH",
    SETTINGS + "/learning",
    "settings",
    "LEARNING_SETTINGS_UPDATE",
    "Learning configuration update",
    "LearningSettings"
  ),

  rule(
    "PATCH",
    SETTINGS + "/mithra",
    "settings",
    "MITHRA_SETTINGS_UPDATE",
    "Mithra AI configuration update",
    "MithraSettings"
  ),

  rule(
    "PATCH",
    SETTINGS + "/security",
    "settings",
    "SECURITY_SETTINGS_UPDATE",
    "Security configuration update",
    "SecuritySettings"
  ),

  // Data exports

  rule(
    "GET",
    SETTINGS + "/data/export/content",
    "data",
    "CONTENT_EXPORT",
    "Content export request",
    "Content"
  ),

  rule(
    "GET",
    SETTINGS + "/data/export/configuration",
    "data",
    "CONFIGURATION_EXPORT",
    "Configuration export request",
    "Configuration"
  ),

  // Student account

  rule(
    "PATCH",
    ADMIN + "/student-account/profile",
    "student",
    "STUDENT_PROFILE_UPDATE",
    "Student profile update",
    "User"
  ),

  rule(
    "PATCH",
    ADMIN + "/student-account/status",
    "student",
    "STUDENT_STATUS_UPDATE",
    "Student account status update",
    "User"
  ),

  rule(
    "PATCH",
    ADMIN + "/student-account/password",
    "student",
    "STUDENT_PASSWORD_RESET",
    "Student password reset",
    "User"
  ),

  // Audit export

  rule(
    "GET",
    SETTINGS + "/audit/export",
    "audit",
    "AUDIT_EXPORT",
    "Audit log export request",
    "AuditLog"
  ),
];

// ========================================
// CENTRALIZED AUDIT MIDDLEWARE
// ========================================

export function auditMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const startedAt = Date.now();

  const path = req.originalUrl
    .split("?")[0];

  const matchedRule = AUDIT_RULES.find(
    (entry) =>
      entry.method === req.method &&
      entry.pattern.test(path)
  );

  if (!matchedRule) {
    next();
    return;
  }

  const match =
    matchedRule.pattern.exec(path);

  const resourceId =
    match?.[1] ?? null;

  res.once("finish", () => {
    // Ignore unauthenticated admin API
    // requests to prevent log flooding.

    if (
      matchedRule.category !==
        "authentication" &&
      req.user?.role !== "admin"
    ) {
      return;
    }

    const actor =
      res.locals.auditActor ?? req.user;

    const actorId =
      typeof actor?.id === "string" &&
      mongoose.isObjectIdOrHexString(
        actor.id
      )
        ? new mongoose.Types.ObjectId(
            actor.id
          )
        : null;

    const actorRole =
      actor?.role === "admin" ||
      actor?.role === "student"
        ? actor.role
        : "unknown";

    const successful =
      res.statusCode >= 200 &&
      res.statusCode < 300;

    void recordAuditLog({
      actorId,

      actorRole,

      action: matchedRule.action,

      category: matchedRule.category,

      description:
        matchedRule.description +
        (successful
          ? " — successful"
          : " — failed"),

      resourceType:
        matchedRule.resourceType,

      resourceId,

      status: successful
        ? "success"
        : "failed",

      method: req.method,

      statusCode: res.statusCode,

      durationMs:
        Date.now() - startedAt,
    }).catch(() => {
      console.error(
        "[AUDIT] Failed to persist event:",
        matchedRule.action
      );
    });
  });

  next();
}