import cors from "cors";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { health } from "./controllers/health.controller";
import { errorHandler } from "./middlewares/error-handler";
import { notFound } from "./middlewares/not-found";
import { apiLimiter } from "./middlewares/rate-limit";
import { apiRoutes } from "./routes";

export function createApp() {
  const app = express();
  app.set("trust proxy", env.TRUST_PROXY);

  app.use(pinoHttp({ logger }));
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGINS }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/health", health);
  app.use("/api/v1", apiLimiter, apiRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
