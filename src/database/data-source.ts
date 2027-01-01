import "reflect-metadata";
import path from "node:path";
import { DataSource } from "typeorm";
import { env } from "../config/env";
import { User } from "../entities/user.entity";
import { UserSession } from "../entities/user-session.entity";

export const dataSource = new DataSource({
  type: "mariadb",
  host: env.DB_HOST,
  port: env.DB_PORT,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  charset: "utf8mb4",
  timezone: "Z",
  entities: [User, UserSession],
  migrations: [path.join(__dirname, "migrations", "*.{ts,js}")],
  // Schema changes go through migrations only.
  synchronize: false,
});
