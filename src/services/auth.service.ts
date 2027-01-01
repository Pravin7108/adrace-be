import bcrypt from "bcryptjs";
import { type EntityManager, QueryFailedError } from "typeorm";
import { dataSource } from "../database/data-source";
import { User, UserRole, UserStatus } from "../entities/user.entity";
import { AppError } from "../utils/app-error";
import type { LoginInput, SignupInput } from "../validators/auth.validator";
import { createSession, type DeviceInfo } from "./session.service";

const BCRYPT_ROUNDS = 12;
// Compared against when the email is unknown, so response time does not
// reveal which emails are registered.
const DUMMY_HASH = bcrypt.hash("unused", BCRYPT_ROUNDS);

const users = () => dataSource.getRepository(User);

function toPublicUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    countryCode: user.countryCode,
    phoneNumber: user.phoneNumber,
    companyName: user.companyName,
    role: user.role,
    status: user.status,
    numberOfSessions: user.numberOfSessions,
    createdAt: user.createdAt,
    lastUpdated: user.lastUpdated,
  };
}

function isDuplicateEntry(err: unknown): boolean {
  return (
    err instanceof QueryFailedError &&
    (err.driverError as { code?: string }).code === "ER_DUP_ENTRY"
  );
}

export async function signup(input: SignupInput, device: DeviceInfo) {
  const user = users().create({
    name: input.name,
    email: input.email,
    countryCode: input.countryCode,
    phoneNumber: input.phoneNumber,
    companyName: input.companyName,
    passwordHash: await bcrypt.hash(input.password, BCRYPT_ROUNDS),
    role: UserRole.Runner,
    status: UserStatus.Active,
    // Signing up also logs the user in.
    numberOfSessions: 1,
  });

  try {
    const accessToken = await dataSource.transaction(async (manager) => {
      await manager.save(user);
      return createSession(manager, user.id, device);
    });
    return { user: toPublicUser(user), accessToken };
  } catch (err) {
    // Rely on the unique index: checking first would race with other requests.
    if (isDuplicateEntry(err)) {
      throw new AppError(409, "EMAIL_TAKEN", "This email is already registered");
    }
    throw err;
  }
}

/** Increments in SQL, so simultaneous logins are all counted. */
async function incrementSessionCount(manager: EntityManager, userId: string) {
  await manager
    .createQueryBuilder()
    .update(User)
    .set({
      numberOfSessions: () => "number_of_sessions + 1",
      // A login is not a profile change, so keep the old value.
      lastUpdated: () => "last_updated",
    })
    .where("id = :userId", { userId })
    .execute();
}

export async function login(input: LoginInput, device: DeviceInfo) {
  const user = await users()
    .createQueryBuilder("user")
    .addSelect("user.passwordHash")
    .where("user.email = :email", { email: input.email })
    .getOne();

  const passwordMatches = await bcrypt.compare(
    input.password,
    user?.passwordHash ?? (await DUMMY_HASH),
  );
  if (!user || !passwordMatches) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Incorrect email or password");
  }
  if (user.status !== UserStatus.Active) {
    throw new AppError(403, "ACCOUNT_SUSPENDED", "This account is suspended");
  }

  const accessToken = await dataSource.transaction(async (manager) => {
    await incrementSessionCount(manager, user.id);
    return createSession(manager, user.id, device);
  });
  return { user: await getCurrentUser(user.id), accessToken };
}

export async function getCurrentUser(userId: string) {
  const user = await users().findOneBy({ id: userId, status: UserStatus.Active });
  if (!user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }
  return toPublicUser(user);
}
