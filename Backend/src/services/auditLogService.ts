import mongoose, {
  type FilterQuery,
} from "mongoose";

import { z } from "zod";

import AuditLog, {
  AUDIT_CATEGORIES,
  type IAuditLog,
} from "../models/AuditLog.js";

// ========================================
// QUERY VALIDATION
// ========================================

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(
      value + "T00:00:00.000Z"
    );

    return (
      Number.isFinite(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }, "Invalid date.");

export const auditQuerySchema = z
  .object({
    page: z.coerce
      .number()
      .int()
      .min(1)
      .max(1000)
      .default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(20),

    search: z.string()
      .trim()
      .max(100)
      .optional(),

    category: z
      .enum(AUDIT_CATEGORIES)
      .optional(),

    status: z
      .enum(["success", "failed"])
      .optional(),

    from: dateSchema.optional(),

    to: dateSchema.optional(),
  })
  .strict()
  .refine(
    (value) =>
      !value.from ||
      !value.to ||
      value.from <= value.to,
    {
      message: "Invalid date range.",
    }
  );

export type AuditQuery = z.infer<
  typeof auditQuerySchema
>;

// ========================================
// CREATE AUDIT LOG
// ========================================

export async function recordAuditLog(
  input: Omit<IAuditLog, "createdAt">
) {
  await AuditLog.create({
    ...input,
    createdAt: new Date(),
  });
}

// ========================================
// SAFE REGEX SEARCH
// ========================================

function escapeRegex(value: string) {
  return value.replace(
    /[.*+?^$()|[\]\\]/g,
    "\\$&"
  );
}

// ========================================
// FILTER BUILDER
// Dates use UTC boundaries.
// ========================================

function buildFilter(
  query: AuditQuery
): FilterQuery<IAuditLog> {
  const filter: FilterQuery<IAuditLog> = {};

  if (query.category) {
    filter.category = query.category;
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.search) {
    const search = new RegExp(
      escapeRegex(query.search),
      "i"
    );

    filter.$or = [
      { action: search },
      { description: search },
      { resourceType: search },
    ];
  }

  if (query.from || query.to) {
    const range: {
      $gte?: Date;
      $lt?: Date;
    } = {};

    if (query.from) {
      range.$gte = new Date(
        query.from + "T00:00:00.000Z"
      );
    }

    if (query.to) {
      const end = new Date(
        query.to + "T00:00:00.000Z"
      );

      end.setUTCDate(
        end.getUTCDate() + 1
      );

      range.$lt = end;
    }

    filter.createdAt = range;
  }

  return filter;
}

// ========================================
// AUDIT OVERVIEW
// ========================================

export async function getAuditOverview() {
  const today = new Date();

  today.setUTCHours(0, 0, 0, 0);

  const [
    total,
    todayCount,
    successful,
    failed,
  ] = await Promise.all([
    AuditLog.countDocuments({})
      .maxTimeMS(10000),

    AuditLog.countDocuments({
      createdAt: {
        $gte: today,
      },
    }).maxTimeMS(10000),

    AuditLog.countDocuments({
      status: "success",
    }).maxTimeMS(10000),

    AuditLog.countDocuments({
      status: "failed",
    }).maxTimeMS(10000),
  ]);

  return {
    total,
    today: todayCount,
    successful,
    failed,
    checkedAt: new Date().toISOString(),
  };
}

// ========================================
// PAGINATED LOGS
// ========================================

export async function getAuditLogs(
  query: AuditQuery
) {
  const filter = buildFilter(query);

  const skip =
    (query.page - 1) * query.limit;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip(skip)
      .limit(query.limit)
      .maxTimeMS(10000)
      .lean(),

    AuditLog.countDocuments(filter)
      .maxTimeMS(10000),
  ]);

  return {
    logs,

    pagination: {
      page: query.page,
      limit: query.limit,
      total,

      totalPages: Math.max(
        1,
        Math.ceil(total / query.limit)
      ),
    },
  };
}

// ========================================
// SINGLE AUDIT RECORD
// ========================================

export async function getAuditLogById(
  id: string
) {
  if (
    !mongoose.isObjectIdOrHexString(id)
  ) {
    return null;
  }

  return AuditLog.findById(id).lean();
}

// ========================================
// EXPORT FILTERED LOGS
// ========================================

export async function exportAuditLogs(
  query: AuditQuery
) {
  const MAX_RECORDS = 5000;

  const logs = await AuditLog
    .find(buildFilter(query))
    .sort({
      createdAt: -1,
      _id: -1,
    })
    .limit(MAX_RECORDS + 1)
    .maxTimeMS(30000)
    .lean();

  if (logs.length > MAX_RECORDS) {
    throw Object.assign(
      new Error(
        "Too many records. Select a smaller date range."
      ),
      { statusCode: 413 }
    );
  }

  return {
    metadata: {
      application: "MISSION KHAKI",
      exportType: "audit-logs",
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      totalRecords: logs.length,
    },

    logs,
  };
}