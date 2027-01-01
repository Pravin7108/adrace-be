import { createApp } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { dataSource } from "./database/data-source";

async function main() {
  await dataSource.initialize();
  logger.info("Database connected");

  const server = createApp().listen(env.PORT, (err?: Error) => {
    if (err) {
      logger.fatal({ err }, "Could not start the server");
      process.exit(1);
    }
    logger.info(`API listening on http://localhost:${env.PORT}`);
  });

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info(`${signal} received, shutting down`);
    // Do not wait forever for open connections.
    setTimeout(() => process.exit(1), 10_000).unref();
    server.close(async () => {
      await dataSource.destroy();
      process.exit(0);
    });
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((err: unknown) => {
  logger.fatal({ err }, "Startup failed");
  process.exit(1);
});
