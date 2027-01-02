import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

export enum UserRole {
  Runner = "runner",
}

export enum UserStatus {
  Active = "ACTIVE",
  Suspended = "SUSPENDED",
}

// Always give columns an explicit `type`: tsx and vitest do not emit the
// decorator metadata TypeORM would otherwise infer it from.
@Entity("user_table")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 100 })
  name!: string;

  @Column({ type: "varchar", length: 254, unique: true })
  email!: string;

  /** With the leading plus, e.g. "+91". */
  @Column({ name: "country_code", type: "varchar", length: 4 })
  countryCode!: string;

  /** Digits only, without the country code. Text, so leading zeros survive. */
  @Column({ name: "phone_number", type: "varchar", length: 14 })
  phoneNumber!: string;

  @Column({ name: "company_name", type: "varchar", length: 150, nullable: true })
  companyName!: string | null;

  // Excluded from queries unless explicitly selected.
  @Column({ name: "password_hash", type: "varchar", length: 100, select: false })
  passwordHash!: string;

  @Column({ type: "enum", enum: UserRole, default: UserRole.Runner })
  role!: UserRole;

  @Column({ type: "enum", enum: UserStatus, default: UserStatus.Active })
  status!: UserStatus;

  /** How many times an access token was issued: signup plus every login. */
  @Column({ name: "number_of_sessions", type: "int", unsigned: true, default: 0 })
  numberOfSessions!: number;

  @CreateDateColumn({ name: "created_at", type: "datetime" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "last_updated", type: "datetime" })
  lastUpdated!: Date;
}
