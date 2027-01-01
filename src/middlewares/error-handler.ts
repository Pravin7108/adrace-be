import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/app-error";

/** Errors raised by Express itself, such as malformed JSON or an oversized body. */
function isClientHttpError(err: unknown): err is Error & { status: number } {
  return (
    err instanceof Error &&
    "status" in err &&
    typeof err.status === "number" &&
    err.status >= 400 &&
    err.status < 500
  );
}

function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;
  if (isClientHttpError(err)) return new AppError(err.status, "BAD_REQUEST", err.message);
  return new AppError(500, "INTERNAL_ERROR", "Something went wrong");
}

// Express recognises error handlers by their four parameters.
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  const error = toAppError(err);
  if (error.statusCode >= 500) req.log.error({ err }, "Request failed");

  if (res.headersSent) {
    next(err);
    return;
  }
  res.status(error.statusCode).json({
    error: { code: error.code, message: error.message, details: error.details },
  });
};
