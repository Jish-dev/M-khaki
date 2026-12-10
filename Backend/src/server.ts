import "dotenv/config";
import mongoose from "mongoose";

import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = Number(process.env.PORT || 5000);

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    await connectDB();

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log("");
      console.log("=================================");
      console.log("       MISSION KHAKI API");
      console.log("=================================");
      console.log(" The Road to the Uniform");
      console.log(` Server: http://localhost:${PORT}`);
      console.log(` Environment: ${process.env.NODE_ENV}`);
      console.log(" Status: Operational");
      console.log("=================================");
      console.log("");
    });

    server.on("error", (error) => {
      console.error("Server error:", error);
      process.exit(1);
    });

    const shutdown = () => {
      console.log("Shutting down server...");

      server.close(async () => {
        try {
          await mongoose.disconnect();
          process.exit(0);
        } catch (error) {
          console.error(error);
          process.exit(1);
        }
      });
    };

    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

void startServer();