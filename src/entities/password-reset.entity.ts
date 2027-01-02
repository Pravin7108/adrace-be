import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn, type Relation } from "typeorm";
import { User } from "./user.entity";

/** A pending password reset. One per user, so a new link replaces the old one. */
@Entity("password_resets")
export class PasswordReset {
  @PrimaryColumn({ name: "user_id", type: "uuid" })
  userId!: string;

  @OneToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user!: Relation<User>;

  /** SHA-256 of the emailed token, so a database leak does not expose usable links. */
  @Column({ name: "token_hash", type: "char", length: 64, unique: true })
  tokenHash!: string;

  @Column({ name: "requested_at", type: "datetime", precision: 6 })
  requestedAt!: Date;

  @Column({ name: "expires_at", type: "datetime", precision: 6 })
  expiresAt!: Date;
}
