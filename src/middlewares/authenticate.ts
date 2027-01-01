import type { RequestHandler } from "express";
import { isSessionActive } from "../services/session.service";
import { AppError } from "../utils/app-error";
import { verifyAccessToken } from "../utils/jwt";

/** Requires an "Authorization: Bearer <token>" header for a session that is still active. */
export const authenticate: RequestHandler = async (req, _res, next) => {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  const auth = scheme?.toLowerCase() === "bearer" && token ? verifyAccessToken(token) : null;

  if (!auth || !(await isSessionActive(auth.sessionId, auth.userId))) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }
  req.auth = auth;
  next();
};
