import type { RequestHandler } from "express";
import { z } from "zod";
import { AppError } from "../utils/app-error";

/** Validates req.body and replaces it with the parsed result. */
export function validateBody(schema: z.ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      throw new AppError(400, "VALIDATION_ERROR", "Invalid request data", details);
    }
    req.body = result.data;
    next();
  };
}
