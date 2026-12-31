import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { allowedOrigins } from "./config/env.js";
import { csrfMiddleware } from "./middlewares/csrf.middleware.js";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import { loggerMiddleware } from "./middlewares/logger.middleware.js";
import { apiLimiter } from "./middlewares/rate-limit.middleware.js";
import { apiRouter } from "./routes/index.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins.length > 0 ? allowedOrigins : true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(loggerMiddleware);
  app.use(apiLimiter);
  app.use(csrfMiddleware);

  app.get("/", (_req, res) => {
    res.json({
      name: "JELAJAHNUSA Backend API",
      status: "ok",
      baseUrl: "/api",
      health: "/api/health",
    });
  });

  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
