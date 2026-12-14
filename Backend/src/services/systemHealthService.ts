import mongoose from "mongoose";
import { performance } from "node:perf_hooks";
import { getHeapStatistics } from "node:v8";

import MithraSettings from "../models/MithraSettings.js";

type ServiceStatus =
  | "operational"
  | "degraded"
  | "unavailable"
  | "configured"
  | "disabled"
  | "unknown";

interface HealthService {
  id: string;
  name: string;
  description: string;
  status: ServiceStatus;
  responseTime?: number;
}

// ========================================
// DATABASE HEALTH
// ========================================

async function checkDatabase(): Promise<HealthService> {
  const start = performance.now();

  const service = {
    id: "database",
    name: "MongoDB",
    description: "Primary database connection",
  };

  if (
    mongoose.connection.readyState !== 1 ||
    !mongoose.connection.db
  ) {
    return {
      ...service,
      status: "unavailable",
    };
  }

  try {
    await mongoose.connection.db.command(
      { ping: 1 },
      { timeoutMS: 3000 }
    );

    return {
      ...service,
      status: "operational",
      responseTime: Math.round(
        performance.now() - start
      ),
    };
  } catch {
    return {
      ...service,
      status: "unavailable",
    };
  }
}

// ========================================
// MITHRA AI CONFIGURATION
// ========================================

async function checkMithraAI(
  databaseAvailable: boolean
) {
  const apiKeyConfigured = Boolean(
    process.env.GEMINI_API_KEY?.trim()
  );

  const fallback = {
    provider: "gemini",
    model: null as string | null,
    enabled: null as boolean | null,
    apiKeyConfigured,
    connectivity: "not-tested",
  };

  if (!databaseAvailable) {
    return {
      ...fallback,
      status: "unknown" as ServiceStatus,
    };
  }

  try {
    // Read-only query.
    // Does not initialize or modify settings.

    const settings = await MithraSettings
      .findOne({ key: "mithra" })
      .select("enabled provider model")
      .maxTimeMS(3000)
      .lean();

    if (!settings) {
      return {
        ...fallback,
        status: "unknown" as ServiceStatus,
      };
    }

    const validModel =
      /^[a-zA-Z0-9._-]+$/.test(
        settings.model
      );

    const status: ServiceStatus =
      !settings.enabled
        ? "disabled"
        : apiKeyConfigured && validModel
          ? "configured"
          : "degraded";

    return {
      provider: settings.provider,
      model: settings.model,
      enabled: settings.enabled,
      apiKeyConfigured,
      connectivity: "not-tested",
      status,
    };
  } catch {
    return {
      ...fallback,
      status: "unknown" as ServiceStatus,
    };
  }
}

// ========================================
// SYSTEM HEALTH REPORT
// ========================================

export async function getSystemHealth() {
  const start = performance.now();

  const database = await checkDatabase();

  const mithra = await checkMithraAI(
    database.status === "operational"
  );

  const memory = process.memoryUsage();

  const heap = getHeapStatistics();

  const authenticationConfigured = Boolean(
    process.env.JWT_SECRET?.trim()
  );

  const services: HealthService[] = [
    {
      id: "api",
      name: "Backend API",
      description: "Express REST API",
      status: "operational",
    },

    database,

    {
      id: "authentication",
      name: "Authentication",
      description: "JWT configuration",
      status: authenticationConfigured
        ? "configured"
        : "unavailable",
    },

    {
      id: "mithra",
      name: "Mithra AI",
      description: "Gemini provider configuration",
      status: mithra.status,
    },
  ];

  const overallStatus =
    database.status !== "operational" ||
    !authenticationConfigured ||
    mithra.status === "degraded" ||
    mithra.status === "unknown"
      ? "degraded"
      : "operational";

  return {
    status: overallStatus,

    checkedAt: new Date().toISOString(),

    responseTime: Math.round(
      performance.now() - start
    ),

    uptimeSeconds: Math.floor(
      process.uptime()
    ),

    services,

    memory: {
      rss: memory.rss,
      heapUsed: memory.heapUsed,
      heapTotal: memory.heapTotal,
      heapLimit: heap.heap_size_limit,
      external: memory.external,

      heapUsagePercentage: Math.round(
        (memory.heapUsed / memory.heapTotal) * 100
      ),
    },

    system: {
      application: "MISSION KHAKI",
      version: "1.0.0",
      environment:
        process.env.NODE_ENV || "development",
      nodeVersion: process.version,
      platform: process.platform,
      architecture: process.arch,
    },

    mithra,
  };
}