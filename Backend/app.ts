import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

import {
  notFound,
  errorHandler,
} from "./src/middleware/errorMiddleware.js";

import authRoutes from "./src/routes/authRoutes.js";
import missionRoutes from "./src/routes/missionRoutes.js";
const app = express();

// ========================================
// SECURITY
// ========================================

app.use(helmet());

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

app.use(express.json({ limit: "2mb" }));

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

// ========================================
// APPLICATION ROUTES
// ========================================

app.use("/api/v1/auth", authRoutes);
// ========================================
// ROOT ROUTE
// ========================================

app.get("/", (_req, res) => {
  res.json({
    success: true,
    application: "MISSION KHAKI",
    tagline: "The Road to the Uniform",
    version: "1.0.0",
    status: "Operational",
  });
});

// ========================================
// APPLICATION ROUTES
// ========================================

app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/mission", missionRoutes);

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
// APPLICATION ROUTES
// ========================================

// Authentication
// Subjects
// Lessons
// Mission 150
// Questions
// Mock Tests
// Mithra AI
// Current Affairs
// Study Progress

// ========================================
// ERROR HANDLING
// ========================================

app.use(notFound);
app.use(errorHandler);

export default app;