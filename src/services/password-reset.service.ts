import { createHash, randomBytes } from "node:crypto";
import { MoreThan } from "typeorm";
import { env } from "../config/env";
import { dataSource } from "../database/data-source";
import { PasswordReset } from "../entities/password-reset.entity";
import { User, UserStatus } from "../entities/user.entity";
import { AppError } from "../utils/app-error";
import { hashPassword } from "../utils/password";
import type { ResetPasswordInput } from "../validators/auth.validator";
import { sendPasswordResetEmail } from "./email.service";
import { revokeAllSessions } from "./session.service";

const VALID_MINUTES = 5;
// Stops someone from flooding another person's inbox.
const COOLDOWN_MS = 60 * 1000;

const resets = () => dataSource.getRepository(PasswordReset);

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Emails a reset link if the account exists. Does nothing otherwise. */
export async function requestPasswordReset(email: string): Promise<void> {
  const user = await dataSource
    .getRepository(User)
    .findOneBy({ email, status: UserStatus.Active });
  if (!user) return;

  const now = Date.now();
  const sentRecently = await resets().existsBy({
    userId: user.id,
    requestedAt: MoreThan(new Date(now - COOLDOWN_MS)),
  });
  if (sentRecently) return;

  const token = randomBytes(32).toString("base64url");
  await resets().upsert(
    {
      userId: user.id,
      tokenHash: hashToken(token),
      requestedAt: new Date(now),
      expiresAt: new Date(now + VALID_MINUTES * 60 * 1000),
    },
    ["userId"],
  );

  // After the "#", so browsers never send the token to a server that could log it.
  const link = new URL(`/reset-password#token=${token}`, env.FRONTEND_URL).href;
  await sendPasswordResetEmail(user.email, link, VALID_MINUTES);
}

const invalidLink = () =>
  new AppError(
    400,
    "INVALID_RESET_TOKEN",
    "This reset link is not valid. It may have been used already or replaced by a newer one.",
  );

/** Throws if the link can't be used. Expired rows are kept, to tell the user why. */
async function findUsableReset(token: string): Promise<PasswordReset> {
  const reset = await resets().findOneBy({ tokenHash: hashToken(token) });
  if (!reset) throw invalidLink();
  if (reset.expiresAt <= new Date()) {
    throw new AppError(
      400,
      "EXPIRED_RESET_TOKEN",
      `This reset link has expired. Links work for ${VALID_MINUTES} minutes.`,
    );
  }
  return reset;
}

/** Lets the reset page show a problem before the user types a new password. */
export async function checkResetToken(token: string): Promise<void> {
  await findUsableReset(token);
}

/** Sets the new password, uses up the link and logs the user out everywhere. */
export async function resetPassword({ token, password }: ResetPasswordInput): Promise<void> {
  const { userId, tokenHash } = await findUsableReset(token);

  const passwordHash = await hashPassword(password);
  await dataSource.transaction(async (manager) => {
    // Of two simultaneous requests with the same link, only one deletes the row.
    const { affected } = await manager.delete(PasswordReset, { tokenHash });
    if (affected !== 1) throw invalidLink();

    await manager.update(User, { id: userId }, { passwordHash });
    await revokeAllSessions(userId, manager);
  });
}
