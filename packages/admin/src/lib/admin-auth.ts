export interface AdminSessionData {
  id?: string;
  userId: string;
  token: string;
  ip: string | null;
  userAgent: string | null;
  createdAt: Date;
  expiresAt: Date;
  lastActivityAt: Date;
  revokedAt: Date | null;
}

const ADMIN_SESSION_DURATION_MS = 60 * 60 * 1000; // 1 hour

/**
 * Create a new admin session with 1 hour expiry
 */
export function createAdminSession(
  userId: string,
  token: string,
  ip: string | null = null,
  userAgent: string | null = null
): AdminSessionData {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ADMIN_SESSION_DURATION_MS);

  return {
    userId,
    token,
    ip,
    userAgent,
    createdAt: now,
    expiresAt,
    lastActivityAt: now,
    revokedAt: null,
  };
}

/**
 * Check if a session has expired (either time-wise or by revocation)
 */
export function isSessionExpired(session: AdminSessionData): boolean {
  if (session.revokedAt) return true;
  return new Date() > session.expiresAt;
}

/**
 * Validate that a session is currently active and valid
 */
export function validateAdminSession(session: AdminSessionData): boolean {
  return !isSessionExpired(session);
}

/**
 * Revoke an admin session by setting the revokedAt timestamp
 */
export function revokeAdminSession(session: AdminSessionData): AdminSessionData {
  return {
    ...session,
    revokedAt: new Date(),
  };
}

/**
 * Update the last activity timestamp for a session
 */
export function updateSessionActivity(session: AdminSessionData): AdminSessionData {
  return {
    ...session,
    lastActivityAt: new Date(),
  };
}
