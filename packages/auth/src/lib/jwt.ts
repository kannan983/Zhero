import { SignJWT, jwtVerify } from 'jose';

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

// Development fallback secrets (DO NOT USE IN PRODUCTION)
const DEV_SECRETS = {
  JWT_SECRET: 'dev-jwt-secret-at-least-32-chars-long-for-testing',
  JWT_REFRESH_SECRET: 'dev-jwt-refresh-secret-at-least-32-chars-for-testing',
};

/**
 * Get JWT secret as Uint8Array for jose library
 */
function getJWTSecret(secretName: 'JWT_SECRET' | 'JWT_REFRESH_SECRET'): Uint8Array {
  let secret = process.env[secretName];

  // Use fallback for development only
  if (!secret && process.env.NODE_ENV !== 'production') {
    console.warn(`⚠️ ${secretName} not set, using development fallback (NOT FOR PRODUCTION)`);
    secret = DEV_SECRETS[secretName];
  }

  if (!secret) {
    throw new Error(`${secretName} environment variable is not set`);
  }
  if (secret.length < 32) {
    throw new Error(`${secretName} must be at least 32 characters long`);
  }
  return new TextEncoder().encode(secret);
}

export interface TokenPayload {
  userId: string;
  iat?: number;
  exp?: number;
}

/**
 * Generate a JWT access token
 * @param userId - User ID to encode in token
 * @returns Promise with signed JWT token
 */
export async function generateAccessToken(userId: string): Promise<string> {
  const secret = getJWTSecret('JWT_SECRET');
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_EXPIRY)
    .sign(secret);
}

/**
 * Generate a JWT refresh token
 * @param userId - User ID to encode in token
 * @returns Promise with signed JWT token
 */
export async function generateRefreshToken(userId: string): Promise<string> {
  const secret = getJWTSecret('JWT_REFRESH_SECRET');
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(REFRESH_TOKEN_EXPIRY)
    .sign(secret);
}

/**
 * Verify and decode an access token
 * @param token - Token to verify
 * @returns Promise with decoded payload
 * @throws If token is invalid or expired
 */
export async function verifyAccessToken(token: string): Promise<TokenPayload> {
  const secret = getJWTSecret('JWT_SECRET');
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as TokenPayload;
  } catch (error) {
    throw new Error('Invalid or expired access token');
  }
}

/**
 * Verify and decode a refresh token
 * @param token - Token to verify
 * @returns Promise with decoded payload
 * @throws If token is invalid or expired
 */
export async function verifyRefreshToken(token: string): Promise<TokenPayload> {
  const secret = getJWTSecret('JWT_REFRESH_SECRET');
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as TokenPayload;
  } catch (error) {
    throw new Error('Invalid or expired refresh token');
  }
}

/**
 * Extract user ID from token without verification (unsafe, use only for logging)
 */
export function extractUserIdFromToken(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const decoded = JSON.parse(Buffer.from(parts[1], 'base64').toString());
    return decoded.userId || null;
  } catch {
    return null;
  }
}
