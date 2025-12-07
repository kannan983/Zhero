import { describe, it, expect } from 'vitest';
import { generateToken, generateVerificationCode } from '../lib/token';

describe('Token utilities', () => {
  describe('generateToken', () => {
    it('should generate a token', () => {
      const token = generateToken();

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.length).toBeGreaterThan(0);
    });

    it('should generate different tokens on each call', () => {
      const token1 = generateToken();
      const token2 = generateToken();

      expect(token1).not.toBe(token2);
    });

    it('should generate URL-safe base64 token', () => {
      const token = generateToken();

      // Base64url characters
      const urlSafeRegex = /^[A-Za-z0-9_-]+$/;
      expect(token).toMatch(urlSafeRegex);
    });

    it('should generate tokens of consistent length', () => {
      const tokens = Array.from({ length: 10 }, () => generateToken());
      const lengths = tokens.map((t) => t.length);

      // All should have same length (32 bytes in base64url = 43 chars)
      expect(new Set(lengths).size).toBe(1);
    });
  });

  describe('generateVerificationCode', () => {
    it('should generate a 6-digit code', () => {
      const code = generateVerificationCode();

      expect(code).toMatch(/^\d{6}$/);
    });

    it('should generate different codes', () => {
      const code1 = generateVerificationCode();
      const code2 = generateVerificationCode();

      // Could theoretically collide but very unlikely with multiple generations
      const codes = new Set(
        Array.from({ length: 100 }, () => generateVerificationCode())
      );
      expect(codes.size).toBeGreaterThan(50);
    });

    it('should be numeric only', () => {
      const codes = Array.from({ length: 20 }, () => generateVerificationCode());

      codes.forEach((code) => {
        expect(parseInt(code, 10)).toBeGreaterThanOrEqual(100000);
        expect(parseInt(code, 10)).toBeLessThanOrEqual(999999);
      });
    });
  });
});
