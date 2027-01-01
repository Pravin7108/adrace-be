import type { RequestHandler } from "express";
import { AppError } from "../utils/app-error";
import { verifyAccessToken } from "../utils/jwt";

/** Requires a valid "Authorization: Bearer <token>" header. */
export const authenticate: RequestHandler = (req, _res, next) => {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  const userId = scheme?.toLowerCase() === "bearer" && token ? verifyAccessToken(token) : null;

  if (!userId) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }
  req.userId = userId;
  next();
};
