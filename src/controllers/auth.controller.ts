import type { Request, Response } from "express";
import * as authService from "../services/auth.service";
import * as passwordResetService from "../services/password-reset.service";
import * as sessionService from "../services/session.service";
import { AppError } from "../utils/app-error";
import {
  type CheckResetTokenInput,
  deviceIdSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type ResetPasswordInput,
  type SignupInput,
  type UpdateUserInput,
} from "../validators/auth.validator";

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

export async function updateMe(req: Request, res: Response) {
  const data = await authService.updateUser(req.auth!.userId, req.body as UpdateUserInput);
  res.json({ data });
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

export function forgotPassword(req: Request, res: Response) {
  const { email } = req.body as ForgotPasswordInput;
  // Not awaited: neither the result nor the response time may reveal whether
  // the email is registered.
  passwordResetService.requestPasswordReset(email).catch((err: unknown) => {
    req.log.error({ err }, "Could not send the password reset email");
  });
  res.status(204).end();
}

export async function checkResetToken(req: Request, res: Response) {
  await passwordResetService.checkResetToken((req.body as CheckResetTokenInput).token);
  res.status(204).end();
}

export async function resetPassword(req: Request, res: Response) {
  await passwordResetService.resetPassword(req.body as ResetPasswordInput);
  res.status(204).end();
}
