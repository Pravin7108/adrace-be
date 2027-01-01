import { Router } from "express";
import { authRoutes } from "./auth.routes";

/** Everything here is served under /api/v1. */
export const apiRoutes = Router();

apiRoutes.use("/auth", authRoutes);
