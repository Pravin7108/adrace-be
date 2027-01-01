import type { Request, Response } from "express";
import { isDatabaseReady } from "../services/health.service";

export async function health(_req: Request, res: Response) {
  const ready = await isDatabaseReady();
  res.status(ready ? 200 : 503).json({
    status: ready ? "ok" : "unavailable",
    database: ready ? "up" : "down",
  });
}
