import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { authenticate } from "../middlewares/authenticate";
import { authLimiter } from "../middlewares/rate-limit";
import { validateBody } from "../middlewares/validate";
import { loginSchema, signupSchema } from "../validators/auth.validator";

export const authRoutes = Router();

authRoutes.post("/signup", authLimiter, validateBody(signupSchema), authController.signup);
authRoutes.post("/login", authLimiter, validateBody(loginSchema), authController.login);
authRoutes.get("/me", authenticate, authController.me);
authRoutes.get("/devices", authenticate, authController.devices);
authRoutes.post("/logout", authenticate, authController.logout);
authRoutes.post("/logout-all", authenticate, authController.logoutAll);
