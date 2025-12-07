import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  createAdminSession,
  validateAdminSession,
  revokeAdminSession,
  isSessionExpired,
} from '../src/lib/admin-auth';

// Mock data
const mockUserId = 'user-1';
const mockToken = 'test-token-123';
const mockIp = '192.168.1.1';
const mockUserAgent = 'Mozilla/5.0';

describe('Admin Auth Service', () => {
  describe('createAdminSession', () => {
    it('should create a valid admin session object with 1 hour expiry', () => {
      const session = createAdminSession(mockUserId, mockToken, mockIp, mockUserAgent);

      expect(session).toEqual(
        expect.objectContaining({
          userId: mockUserId,
          token: mockToken,
          ip: mockIp,
          userAgent: mockUserAgent,
        })
      );
      expect(session.createdAt).toBeInstanceOf(Date);
      expect(session.expiresAt).toBeInstanceOf(Date);
      expect(session.lastActivityAt).toBeInstanceOf(Date);
      expect(session.revokedAt).toBeNull();

      // Check expiry is approximately 1 hour
      const diffMinutes = (session.expiresAt.getTime() - session.createdAt.getTime()) / 1000 / 60;
      expect(diffMinutes).toBeCloseTo(60, -1);
    });
  });

  describe('isSessionExpired', () => {
    it('should return false for a fresh session', () => {
      const session = createAdminSession(mockUserId, mockToken, mockIp, mockUserAgent);
      expect(isSessionExpired(session)).toBe(false);
    });

    it('should return true for an expired session', () => {
      const session = createAdminSession(mockUserId, mockToken, mockIp, mockUserAgent);
      // Set expiry to 1 hour in the past
      session.expiresAt = new Date(Date.now() - 60 * 60 * 1000);
      expect(isSessionExpired(session)).toBe(true);
    });

    it('should return true if session is revoked', () => {
      const session = createAdminSession(mockUserId, mockToken, mockIp, mockUserAgent);
      session.revokedAt = new Date();
      expect(isSessionExpired(session)).toBe(true);
    });
  });

  describe('validateAdminSession', () => {
    it('should return false for a revoked session', () => {
      const session = createAdminSession(mockUserId, mockToken, mockIp, mockUserAgent);
      session.revokedAt = new Date();
      expect(validateAdminSession(session)).toBe(false);
    });

    it('should return false for an expired session', () => {
      const session = createAdminSession(mockUserId, mockToken, mockIp, mockUserAgent);
      session.expiresAt = new Date(Date.now() - 60 * 60 * 1000);
      expect(validateAdminSession(session)).toBe(false);
    });

    it('should return true for a valid active session', () => {
      const session = createAdminSession(mockUserId, mockToken, mockIp, mockUserAgent);
      expect(validateAdminSession(session)).toBe(true);
    });
  });

  describe('revokeAdminSession', () => {
    it('should mark session as revoked with current timestamp', () => {
      const session = createAdminSession(mockUserId, mockToken, mockIp, mockUserAgent);
      expect(session.revokedAt).toBeNull();

      const revoked = revokeAdminSession(session);
      expect(revoked.revokedAt).toBeInstanceOf(Date);
      expect(revoked.revokedAt?.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it('should preserve other session properties when revoking', () => {
      const session = createAdminSession(mockUserId, mockToken, mockIp, mockUserAgent);
      const revoked = revokeAdminSession(session);

      expect(revoked.userId).toBe(mockUserId);
      expect(revoked.token).toBe(mockToken);
      expect(revoked.ip).toBe(mockIp);
      expect(revoked.userAgent).toBe(mockUserAgent);
      expect(revoked.createdAt).toEqual(session.createdAt);
      expect(revoked.expiresAt).toEqual(session.expiresAt);
    });
  });
});
