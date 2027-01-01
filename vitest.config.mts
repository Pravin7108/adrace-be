import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    setupFiles: ["reflect-metadata"],
    env: {
      NODE_ENV: "test",
      LOG_LEVEL: "silent",
      CORS_ORIGINS: "http://localhost:3000",
      DB_HOST: "127.0.0.1",
      DB_PORT: "3307",
      DB_USER: "test",
      DB_PASSWORD: "test",
      DB_NAME: "test",
      JWT_SECRET: "test-only-secret-that-is-long-enough-123",
    },
  },
});
