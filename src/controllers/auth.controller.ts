import type { Request, Response } from "express";
import * as authService from "../services/auth.service";
import * as sessionService from "../services/session.service";
import { AppError } from "../utils/app-error";
import { deviceIdSchema, type LoginInput, type SignupInput } from "../validators/auth.validator";

// Express 5 forwards rejected promises to the error handler, so no try/catch.
// req.auth is always set on routes that use the authenticate middleware.

function getDevice(req: Request): sessionService.DeviceInfo {
  const deviceId = deviceIdSchema.safeParse(req.get("x-device-id"));
  if (!deviceId.success) {
    throw new AppError(400, "VALIDATION_ERROR", "X-Device-Id must be a UUID");
  }
  return {
    deviceId: deviceId.data ?? null,
    userAgent: req.get("user-agent")?.slice(0, 255) ?? null,
  };
}

export async function signup(req: Request, res: Response) {
  const data = await authService.signup(req.body as SignupInput, getDevice(req));
  res.status(201).json({ data });
}

export async function login(req: Request, res: Response) {
  res.json({ data: await authService.login(req.body as LoginInput, getDevice(req)) });
}

export async function me(req: Request, res: Response) {
  res.json({ data: await authService.getCurrentUser(req.auth!.userId) });
}

export async function logout(req: Request, res: Response) {
  await sessionService.revokeSession(req.auth!.sessionId);
  res.status(204).end();
}

export async function logoutAll(req: Request, res: Response) {
  await sessionService.revokeAllSessions(req.auth!.userId);
  res.status(204).end();
}

export async function devices(req: Request, res: Response) {
  const { userId, sessionId } = req.auth!;
  res.json({ data: await sessionService.getLoggedInDevices(userId, sessionId) });
}
