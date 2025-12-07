import { randomBytes } from 'crypto';

/**
 * Generate a secure random token (32 bytes, URL-safe base64)
 * @returns URL-safe base64 encoded token
 */
export function generateToken(): string {
  return randomBytes(32).toString('base64url');
}

/**
 * Generate a 6-digit numeric code (for future 2FA support)
 * @returns Random 6-digit code as string
 */
export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
