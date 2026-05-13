import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { env } from "./utils/env.js";
import { UPLOADS_DIR } from "./paths.js";
import { notFound, errorHandler } from "./middleware/errors.js";
import { authRoutes } from "./routes/authRoutes.js";
import { eventRoutes } from "./routes/eventRoutes.js";
import { postRoutes } from "./routes/postRoutes.js";
import { userRoutes } from "./routes/userRoutes.js";
import { organizationRoutes } from "./routes/organizationRoutes.js";

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
      methods: ["GET", "HEAD", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      optionsSuccessStatus: 204,
    })
  );

  if (env.NODE_ENV !== "development") {
    app.use(
      rateLimit({
        windowMs: env.RATE_LIMIT_WINDOW_MS,
        max: env.RATE_LIMIT_MAX_REQUESTS,
        standardHeaders: true,
        legacyHeaders: false,
        message: { success: false, error: { code: "RATE_LIMIT", message: "Too many requests" } },
      })
    );
  }

  app.use(compression());
  app.use(morgan(env.NODE_ENV === "development" ? "dev" : "combined"));

  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  app.use("/uploads", express.static(UPLOADS_DIR));

  app.get("/health", (_req, res) => {
    res.status(200).json({
      status: "OK",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: env.NODE_ENV,
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/events", eventRoutes);
  app.use("/api/posts", postRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/organizations", organizationRoutes);

  app.get("/", (_req, res) => {
    res.json({
      message: "Capstone Backend API (v2)",
      endpoints: {
        auth: "/api/auth",
        users: "/api/users",
        posts: "/api/posts",
        events: "/api/events",
        organizations: "/api/organizations",
      },
    });
  });

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

