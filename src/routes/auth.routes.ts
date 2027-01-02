import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { authenticate } from "../middlewares/authenticate";
import { authLimiter } from "../middlewares/rate-limit";
import { validateBody } from "../middlewares/validate";
import {
  checkResetTokenSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  updateUserSchema,
} from "../validators/auth.validator";

export const authRoutes = Router();

authRoutes.post("/signup", authLimiter, validateBody(signupSchema), authController.signup);
authRoutes.post("/login", authLimiter, validateBody(loginSchema), authController.login);
authRoutes.post(
  "/forgot-password",
  authLimiter,
  validateBody(forgotPasswordSchema),
  authController.forgotPassword,
);
authRoutes.post(
  "/reset-password/check",
  validateBody(checkResetTokenSchema),
  authController.checkResetToken,
);
authRoutes.post(
  "/reset-password",
  authLimiter,
  validateBody(resetPasswordSchema),
  authController.resetPassword,
);
authRoutes.get("/me", authenticate, authController.me);
authRoutes.patch("/me", authenticate, validateBody(updateUserSchema), authController.updateMe);
authRoutes.get("/devices", authenticate, authController.devices);
authRoutes.post("/logout", authenticate, authController.logout);
authRoutes.post("/logout-all", authenticate, authController.logoutAll);
