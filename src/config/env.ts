import { existsSync } from "node:fs";
import { z } from "zod";

// Real environment variables take precedence over .env.
if (process.env.NODE_ENV !== "test" && existsSync(".env")) {
  process.loadEnvFile(".env");
}

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),
    CORS_ORIGINS: z
      .string()
      .default("http://localhost:3000")
      .transform((value) =>
        value
          .split(",")
          .map((origin) => origin.trim())
          .filter(Boolean),
      ),
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    DB_HOST: z.string().min(1),
    DB_PORT: z.coerce.number().int().default(3306),
    DB_USER: z.string().min(1),
    DB_PASSWORD: z.string().min(1),
    DB_NAME: z.string().min(1),
    JWT_SECRET: z.string().min(32, "must be at least 32 characters"),
    JWT_EXPIRES_IN_SECONDS: z.coerce.number().int().positive().default(3600),
    FRONTEND_URL: z.url().default("http://localhost:3000"),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().default(587),
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    MAIL_FROM: z.string().optional(),
  })
  .refine((value) => value.NODE_ENV !== "production" || value.SMTP_HOST, {
    path: ["SMTP_HOST"],
    message: "is required in production",
  })
  .refine((value) => !value.SMTP_HOST || value.MAIL_FROM || value.SMTP_USER, {
    path: ["MAIL_FROM"],
    message: "is required when SMTP_USER is not set",
  });

const result = schema.safeParse(process.env);

if (!result.success) {
  throw new Error(
    `Invalid environment variables (see .env.example):\n${z.prettifyError(result.error)}`,
  );
}

export const env = result.data;
