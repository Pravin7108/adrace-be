import { logger } from "../config/logger";
import { dataSource } from "../database/data-source";

export async function isDatabaseReady(): Promise<boolean> {
  if (!dataSource.isInitialized) return false;
  try {
    await dataSource.query("SELECT 1");
    return true;
  } catch (err) {
    logger.warn({ err }, "Database health check failed");
    return false;
  }
}
