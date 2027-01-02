import { type EntityManager, IsNull, MoreThan } from "typeorm";
import { env } from "../config/env";
import { dataSource } from "../database/data-source";
import { UserStatus } from "../entities/user.entity";
import { UserSession } from "../entities/user-session.entity";
import { signAccessToken } from "../utils/jwt";

export interface DeviceInfo {
  deviceId: string | null;
  userAgent: string | null;
}

const sessions = () => dataSource.getRepository(UserSession);

const isActive = () => ({ revokedAt: IsNull(), expiresAt: MoreThan(new Date()) });

/** Runs in the caller's transaction and returns the session's access token. */
export async function createSession(
  manager: EntityManager,
  userId: string,
  device: DeviceInfo,
): Promise<string> {
  const session = await manager.save(
    manager.create(UserSession, {
      userId,
      ...device,
      expiresAt: new Date(Date.now() + env.JWT_EXPIRES_IN_SECONDS * 1000),
      revokedAt: null,
    }),
  );
  return signAccessToken({ userId, sessionId: session.id });
}

/** False once the session is logged out or expired, or the user is suspended. */
export function isSessionActive(sessionId: string, userId: string): Promise<boolean> {
  return sessions().existsBy({
    id: sessionId,
    userId,
    ...isActive(),
    user: { status: UserStatus.Active },
  });
}

export async function revokeSession(sessionId: string): Promise<void> {
  await sessions().update({ id: sessionId, revokedAt: IsNull() }, { revokedAt: new Date() });
}

/** Pass a manager to run in the caller's transaction. */
export async function revokeAllSessions(
  userId: string,
  manager: EntityManager = dataSource.manager,
): Promise<void> {
  await manager.update(
    UserSession,
    { userId, revokedAt: IsNull() },
    { revokedAt: new Date() },
  );
}

/** Devices the user is logged in on now, most recent login first. */
export async function getLoggedInDevices(userId: string, currentSessionId: string) {
  const active = await sessions().find({
    where: { userId, ...isActive() },
    order: { createdAt: "DESC" },
  });

  const devices = new Map<string, DeviceInfo & {
    lastLoginAt: Date;
    activeSessions: number;
    isCurrent: boolean;
  }>();
  for (const session of active) {
    // Without a device ID, logins from the same user agent count as one device.
    const key = session.deviceId ? `id:${session.deviceId}` : `ua:${session.userAgent ?? ""}`;
    const isCurrent = session.id === currentSessionId;
    const device = devices.get(key);
    if (device) {
      device.activeSessions += 1;
      device.isCurrent ||= isCurrent;
    } else {
      devices.set(key, {
        deviceId: session.deviceId,
        userAgent: session.userAgent,
        lastLoginAt: session.createdAt,
        activeSessions: 1,
        isCurrent,
      });
    }
  }
  return { deviceCount: devices.size, devices: [...devices.values()] };
}
