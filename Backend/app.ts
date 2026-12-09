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
} from "./src/middleware/errorMiddleware.js";

// ========================================
// ROUTES
// ========================================

import authRoutes from "./src/routes/authRoutes.js";
import missionRoutes from "./src/routes/missionRoutes.js";
import subjectRoutes from "./src/routes/subjectRoutes.js";
import topicRoutes from "./src/routes/topicRoutes.js";
import learningRoutes from "./src/routes/learningRoutes.js";
import adminContentRoutes from "./src/routes/adminContentRoutes.js";
import aiRoutes from "./src/routes/aiRoutes.js";
import sourceRoutes from "./src/routes/sourceRoutes.js";
import bulkImportRoutes from "./src/routes/bulkImportRoutes.js";
import platformSettingsRoutes from "./src/routes/platformSettingsRoutes.js";
import publicPlatformRoutes from "./src/routes/publicPlatformRoutes.js";
import adminAccountRoutes from "./src/routes/adminAccountRoutes.js";
// ========================================
// EXPRESS APPLICATION
// ========================================

const app = express();

// ========================================
// SECURITY
// ========================================

app.use(helmet());

// ========================================
// CORS CONFIGURATION
// ========================================

const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:5173",
  process.env.ADMIN_URL || "http://localhost:5174",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(
        Object.assign(
          new Error("Origin not allowed by CORS"),
          { statusCode: 403 }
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
    message: "Too many requests. Try again later.",
  },
});

app.use("/api", apiLimiter);
app.use("/api/v1/admin/sources", sourceRoutes);
// ========================================
// ROOT ROUTE
// ========================================

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    application: "MISSION KHAKI",
    tagline: "The Road to the Uniform",
    version: "1.0.0",
    status: "Operational",
  });
});

// ========================================
// HEALTH CHECK
// ========================================

app.get("/api/v1/health", (_req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,

    application: "MISSION KHAKI",

    server: "Running",

    database: databaseConnected
      ? "Connected"
      : "Disconnected",

    timestamp: new Date().toISOString(),
  });
});

// ========================================
// AUTHENTICATION ROUTES
// ========================================

app.use(
  "/api/v1/auth",
  authRoutes
);

app.use(
  "/api/v1/admin/ai",
  aiRoutes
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
// ADMIN CONTROL ROOM ROUTES
// ========================================

app.use(
  "/api/v1/admin/content",
  adminContentRoutes
);

app.use(
  "/api/v1/admin/import",
  bulkImportRoutes
);

app.use(
  "/api/v1/admin/settings",
  platformSettingsRoutes
);

app.use(
  "/api/v1/platform",
  publicPlatformRoutes
);

// ========================================
// ADMIN ACCOUNT ROUTES
// ========================================

app.use(
  "/api/v1/admin/account",
  adminAccountRoutes
);
// ========================================
// ERROR HANDLING
// ========================================

app.use(notFound);

app.use(errorHandler);

// ========================================
// EXPORT APPLICATION
// ========================================

export default app;