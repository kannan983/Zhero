import { describe, it, expect, beforeEach } from 'vitest';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  extractUserIdFromToken,
} from '../lib/jwt';

describe('JWT utilities', () => {
  const testUserId = 'test-user-123';

  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret-key-minimum-32-characters-long!';
    process.env.JWT_REFRESH_SECRET =
      'test-refresh-secret-key-minimum-32-characters-long!';
  });

  describe('generateAccessToken', () => {
    it('should generate a valid access token', async () => {
      const token = await generateAccessToken(testUserId);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });

    it('should generate different tokens for same user', async () => {
      const token1 = await generateAccessToken(testUserId);
      // Add small delay to ensure different timestamp (JWT 'iat' is in seconds)
      await new Promise((resolve) => setTimeout(resolve, 1100));
      const token2 = await generateAccessToken(testUserId);

      expect(token1).not.toBe(token2);
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate a valid refresh token', async () => {
      const token = await generateRefreshToken(testUserId);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });
  });

  describe('verifyAccessToken', () => {
    it('should verify valid access token', async () => {
      const token = await generateAccessToken(testUserId);
      const payload = await verifyAccessToken(token);

      expect(payload.userId).toBe(testUserId);
    });

    it('should throw for invalid token', async () => {
      const invalidToken = 'invalid.token.here';

      await expect(verifyAccessToken(invalidToken)).rejects.toThrow();
    });

    it('should throw for corrupted token', async () => {
      const token = await generateAccessToken(testUserId);
      const corrupted = token.slice(0, -5) + 'xxxxx';

      await expect(verifyAccessToken(corrupted)).rejects.toThrow();
    });
  });

  describe('verifyRefreshToken', () => {
    it('should verify valid refresh token', async () => {
      const token = await generateRefreshToken(testUserId);
      const payload = await verifyRefreshToken(token);

      expect(payload.userId).toBe(testUserId);
    });

    it('should throw for invalid refresh token', async () => {
      const invalidToken = 'invalid.token.here';

      await expect(verifyRefreshToken(invalidToken)).rejects.toThrow();
    });
  });

  describe('extractUserIdFromToken', () => {
    it('should extract userId from valid token', async () => {
      const token = await generateAccessToken(testUserId);
      const extractedUserId = extractUserIdFromToken(token);

      expect(extractedUserId).toBe(testUserId);
    });

    it('should return null for invalid token format', () => {
      const invalidToken = 'not.a.jwt';
      const result = extractUserIdFromToken(invalidToken);

      expect(result).toBeNull();
    });

    it('should return null for malformed payload', () => {
      const malformedToken = 'header.invalid_payload.signature';
      const result = extractUserIdFromToken(malformedToken);

      expect(result).toBeNull();
    });
  });

  describe('Token secret validation', () => {
    it('should throw if JWT_SECRET is not set', async () => {
      delete process.env.JWT_SECRET;

      await expect(generateAccessToken(testUserId)).rejects.toThrow(
        'JWT_SECRET environment variable is not set'
      );
    });

    it('should throw if JWT_SECRET is too short', async () => {
      process.env.JWT_SECRET = 'short';

      await expect(generateAccessToken(testUserId)).rejects.toThrow(
        'JWT_SECRET must be at least 32 characters long'
      );
    });

    it('should throw if JWT_REFRESH_SECRET is not set', async () => {
      delete process.env.JWT_REFRESH_SECRET;

      await expect(generateRefreshToken(testUserId)).rejects.toThrow(
        'JWT_REFRESH_SECRET environment variable is not set'
      );
    });
  });
});
