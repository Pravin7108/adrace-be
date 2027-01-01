import type { Request, Response } from "express";
import * as authService from "../services/auth.service";
import type { LoginInput, SignupInput } from "../validators/auth.validator";

// Express 5 forwards rejected promises to the error handler, so no try/catch.

export async function signup(req: Request, res: Response) {
  res.status(201).json({ data: await authService.signup(req.body as SignupInput) });
}

export async function login(req: Request, res: Response) {
  res.json({ data: await authService.login(req.body as LoginInput) });
}

export async function me(req: Request, res: Response) {
  // userId is always set here: the route uses the authenticate middleware.
  res.json({ data: await authService.getCurrentUser(req.userId!) });
}
