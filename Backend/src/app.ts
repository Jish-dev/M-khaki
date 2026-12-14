
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

// ========================================
// MIDDLEWARE
// ========================================

import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

import {
  protect,
  adminOnly,
} from "./middleware/authMiddleware.js";

// ========================================
// ROUTES
// ========================================

import authRoutes from "./routes/authRoutes.js";
import missionRoutes from "./routes/missionRoutes.js";
import subjectRoutes from "./routes/subjectRoutes.js";
import topicRoutes from "./routes/topicRoutes.js";
import learningRoutes from "./routes/learningRoutes.js";

import adminContentRoutes from "./routes/adminContentRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import sourceRoutes from "./routes/sourceRoutes.js";
import bulkImportRoutes from "./routes/bulkImportRoutes.js";

import platformSettingsRoutes from "./routes/platformSettingsRoutes.js";
import publicPlatformRoutes from "./routes/publicPlatformRoutes.js";

import adminAccountRoutes from "./routes/adminAccountRoutes.js";
import studentAccountRoutes from "./routes/studentAccountRoutes.js";

import missionSettingsRoutes from "./routes/missionSettingsRoutes.js";

import createLearningSettingsRoutes from "./routes/learningSettingsRoutes.js";

import mithraSettingsRoutes from "./routes/mithraSettingsRoutes.js";

import securitySettingsRoutes from "./routes/securitySettingsRoutes.js";
import dataManagementRoutes from "./routes/dataManagementRoutes.js";
import {
  auditMiddleware,
} from "./middleware/auditMiddleware.js";

import auditLogRoutes
  from "./routes/auditLogRoutes.js";

import systemHealthRoutes
  from "./routes/systemHealthRoutes.js";
// ========================================
// EXPRESS APPLICATION
// ========================================

const app = express();

// ========================================
// PROXY CONFIGURATION
// ========================================

// Render production reverse proxy support

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// ========================================
// SECURITY
// ========================================

app.use(helmet());
app.use(auditMiddleware);
// ========================================
// CORS CONFIGURATION
// ========================================

const allowedOrigins = [
  process.env.CLIENT_URL ||
  "http://localhost:5173",

  process.env.ADMIN_URL ||
  "http://localhost:5174",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin)
      ) {
        callback(null, true);
        return;
      }

      callback(
        Object.assign(
          new Error(
            "Origin not allowed by CORS"
          ),
          {
            statusCode: 403,
          }
        )
      );
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// ========================================
// BODY PARSERS
// ========================================

app.use(
  express.json({
    limit: "2mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,

    limit: "2mb",
  })
);

// ========================================
// RATE LIMITING
// ========================================

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 300,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,

    message:
      "Too many requests. Try again later.",
  },
});

app.use(
  "/api",
  apiLimiter
);

// ========================================
// ROOT ROUTE
// ========================================

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,

    application: "MISSION KHAKI",

    tagline:
      "The Road to the Uniform",

    version: "1.0.0",

    status: "Operational",
  });
});

// ========================================
// SYSTEM HEALTH
// ========================================

app.use(
  "/api/v1/admin/settings/health",
  systemHealthRoutes
);

// ========================================
// HEALTH CHECK
// ========================================

app.get(
  "/api/v1/health",

  (_req, res) => {
    const databaseConnected =
      mongoose.connection.readyState === 1;

    res
      .status(
        databaseConnected
          ? 200
          : 503
      )
      .json({
        success: databaseConnected,

        application: "MISSION KHAKI",

        server: "Running",

        database: databaseConnected
          ? "Connected"
          : "Disconnected",

        timestamp:
          new Date().toISOString(),
      });
  }
);

// ========================================
// AUTHENTICATION ROUTES
// ========================================

app.use(
  "/api/v1/auth",

  authRoutes
);

// ========================================
// MISSION 150 ROUTES
// ========================================

app.use(
  "/api/v1/mission",

  missionRoutes
);

// ========================================
// KNOWLEDGE BASE ROUTES
// ========================================

app.use(
  "/api/v1/subjects",

  subjectRoutes
);

app.use(
  "/api/v1/topics",

  topicRoutes
);

// ========================================
// LEARNING PROGRESS ROUTES
// ========================================

app.use(
  "/api/v1/learning",

  learningRoutes
);

// ========================================
// ADMIN CONTENT MANAGEMENT
// ========================================

app.use(
  "/api/v1/admin/content",

  adminContentRoutes
);

// ========================================
// DATA MANAGEMENT
// ========================================

app.use(
  "/api/v1/admin/settings/data",
  dataManagementRoutes
);

// ========================================
// MITHRA AI CONFIGURATION
// ========================================

app.use(
  "/api/v1/admin/settings/mithra",
  mithraSettingsRoutes
);

// ========================================
// MITHRA AI ROUTES
// ========================================

app.use(
  "/api/v1/admin/ai",

  aiRoutes
);

// ========================================
// ADMIN ACCOUNT ROUTES
// ========================================

app.use(
  "/api/v1/admin/account",

  adminAccountRoutes
);

// ========================================
// ADMIN SECURITY SETTINGS
// ========================================

app.use(
  "/api/v1/admin/settings/security",
  securitySettingsRoutes
);

app.use(
  "/api/v1/admin/settings/audit",
  auditLogRoutes
);
// ========================================
// STUDENT ACCOUNT MANAGEMENT ROUTES
// ========================================

app.use(
  "/api/v1/admin/student-account",

  studentAccountRoutes
);

// ========================================
// SOURCE LIBRARY ROUTES
// ========================================

app.use(
  "/api/v1/admin/sources",

  sourceRoutes
);

// ========================================
// BULK IMPORT ROUTES
// ========================================

app.use(
  "/api/v1/admin/import",

  bulkImportRoutes
);

// ========================================
// ADMIN MISSION SETTINGS
// ========================================

app.use(
  "/api/v1/admin/settings/mission",

  missionSettingsRoutes
);

// ========================================
// ADMIN LEARNING SETTINGS
// STEP 09.5 — MULTI-STUDENT ARCHITECTURE
// ========================================

app.use(
  "/api/v1/admin/settings/learning",

  createLearningSettingsRoutes(
    protect,

    adminOnly
  )
);

// ========================================
// GENERAL PLATFORM SETTINGS
// ========================================

app.use(
  "/api/v1/admin/settings",

  platformSettingsRoutes
);

// ========================================
// PUBLIC PLATFORM ROUTES
// ========================================

app.use(
  "/api/v1/platform",

  publicPlatformRoutes
);

// ========================================
// FUTURE MULTI-STUDENT ROUTES
// ========================================

// Student Learning Preferences routes
// will be registered in STEP 10.
//
// Student authentication, ownership,
// data isolation and migration must
// be verified before activation.

// ========================================
// ERROR HANDLING
// ========================================

app.use(notFound);

app.use(errorHandler);

// ========================================
// EXPORT APPLICATION
// ========================================

export default app;
