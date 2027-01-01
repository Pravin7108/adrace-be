import { rateLimit } from "express-rate-limit";
import { AppError } from "../utils/app-error";

// Counters are in memory; move them to Redis before running several processes.
function createLimiter(limit: number) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new AppError(429, "RATE_LIMITED", "Too many requests, please try again later"));
    },
  });
}

export const apiLimiter = createLimiter(300);
export const authLimiter = createLimiter(20);
