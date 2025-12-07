import { createClient, RedisClientType } from 'redis';

/**
 * Redis session manager for web clients
 */
export class SessionManager {
  private client: RedisClientType;
  private sessionTTL = 7 * 24 * 60 * 60; // 7 days in seconds

  constructor() {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    this.client = createClient({ url: redisUrl });
  }

  /**
   * Connect to Redis
   */
  async connect(): Promise<void> {
    await this.client.connect();
  }

  /**
   * Disconnect from Redis
   */
  async disconnect(): Promise<void> {
    await this.client.disconnect();
  }

  /**
   * Create a session
   * @param sessionId - Unique session ID
   * @param userId - User ID
   * @param data - Optional session data
   */
  async createSession(
    sessionId: string,
    userId: string,
    data?: Record<string, string>
  ): Promise<void> {
    const sessionData = {
      userId,
      createdAt: new Date().toISOString(),
      ...data,
    };

    await this.client.setEx(
      `session:${sessionId}`,
      this.sessionTTL,
      JSON.stringify(sessionData)
    );
  }

  /**
   * Get session data
   * @param sessionId - Session ID
   * @returns Session data or null if not found
   */
  async getSession(
    sessionId: string
  ): Promise<{ userId: string; createdAt: string; [key: string]: string } | null> {
    const data = await this.client.get(`session:${sessionId}`);
    if (!data) return null;

    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  }

  /**
   * Delete a session
   * @param sessionId - Session ID
   */
  async deleteSession(sessionId: string): Promise<void> {
    await this.client.del(`session:${sessionId}`);
  }

  /**
   * Update session TTL (refresh session)
   * @param sessionId - Session ID
   */
  async refreshSession(sessionId: string): Promise<boolean> {
    const result = await this.client.expire(`session:${sessionId}`, this.sessionTTL);
    return result === 1;
  }

  /**
   * Get all sessions for a user
   * @param userId - User ID
   * @returns Array of session IDs
   */
  async getUserSessions(userId: string): Promise<string[]> {
    const pattern = 'session:*';
    const keys = await this.client.keys(pattern);

    const sessions: string[] = [];
    for (const key of keys) {
      const data = await this.client.get(key);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (parsed.userId === userId) {
            sessions.push(key.replace('session:', ''));
          }
        } catch {
          // Skip invalid sessions
        }
      }
    }

    return sessions;
  }

  /**
   * Delete all sessions for a user
   * @param userId - User ID
   */
  async deleteUserSessions(userId: string): Promise<number> {
    const sessions = await this.getUserSessions(userId);
    if (sessions.length === 0) return 0;

    const keys = sessions.map((sid) => `session:${sid}`);
    const result = await this.client.del(keys);
    return result;
  }
}

/**
 * Create a singleton instance of SessionManager
 */
let sessionManager: SessionManager | null = null;

export function getSessionManager(): SessionManager {
  if (!sessionManager) {
    sessionManager = new SessionManager();
  }
  return sessionManager;
}
