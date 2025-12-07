import { TRPCError } from '@trpc/server';
import {
  hashPassword,
  verifyPassword,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  validatePasswordStrength,
  generateToken,
} from '@zhero/auth';
import { db, users, verificationTokens, loginAttempts } from '@zhero/database';
import { eq, and, gt } from 'drizzle-orm';

import { createTRPCRouter, publicProcedure, protectedProcedure } from '../trpc';
import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
  refreshTokenSchema,
} from '../schemas';

// Helper to check rate limiting (5 attempts per 15 minutes)
async function checkLoginRateLimit(email: string): Promise<boolean> {
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);

  const recentAttempts = await db
    .select()
    .from(loginAttempts)
    .where(
      and(
        eq(loginAttempts.email, email),
        eq(loginAttempts.success, false),
        gt(loginAttempts.createdAt, fifteenMinutesAgo)
      )
    );

  return recentAttempts.length < 5;
}

// Helper to record login attempt
async function recordLoginAttempt(
  email: string,
  success: boolean,
  ip?: string
): Promise<void> {
  await db.insert(loginAttempts).values({
    email,
    success,
    ip: ip || undefined,
  });
}

export const authRouter = createTRPCRouter({
  // Register new user
  register: publicProcedure
    .input(registerSchema)
    .mutation(async ({ input }) => {
      try {
        // Check if user already exists
        const existingUser = await db
          .select()
          .from(users)
          .where(eq(users.email, input.email))
          .limit(1);

        if (existingUser.length > 0) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'User with this email already exists',
          });
        }

        // Validate password strength
        const passwordValidation = validatePasswordStrength(input.password);
        if (!passwordValidation.valid) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: passwordValidation.errors[0],
          });
        }

        // Hash password
        const passwordHash = await hashPassword(input.password);

        // Create user - auto-verified for development (no email service yet)
        const [newUser] = await db
          .insert(users)
          .values({
            email: input.email,
            name: input.name,
            passwordHash,
            status: 'active', // Auto-verified for development
            emailVerified: true, // Auto-verified for development
          })
          .returning();

        // Skip verification token for development
        // TODO: Re-enable email verification when email service is configured
        // const verificationToken = generateToken();
        // const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
        // await db.insert(verificationTokens).values({...});

        return {
          success: true,
          message: 'Registration successful! You can now log in.',
          userId: newUser.id,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('Registration error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to register user',
        });
      }
    }),

  // Login user
  login: publicProcedure.input(loginSchema).mutation(async ({ input, ctx }) => {
    try {
      // Check rate limiting
      const canAttempt = await checkLoginRateLimit(input.email);
      if (!canAttempt) {
        throw new TRPCError({
          code: 'TOO_MANY_REQUESTS',
          message: 'Too many login attempts. Please try again later.',
        });
      }

      // Find user
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      // Verify password (generic error to prevent enumeration)
      if (!user) {
        await recordLoginAttempt(input.email, false);
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid email or password',
        });
      }

      const passwordValid = await verifyPassword(input.password, user.passwordHash);
      if (!passwordValid) {
        await recordLoginAttempt(input.email, false);
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid email or password',
        });
      }

      // Check if email is verified
      if (user.status === 'pending_verification') {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Please verify your email before logging in',
        });
      }

      // Check if user is suspended
      if (user.status === 'suspended') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'This account has been suspended',
        });
      }

      // Record successful login
      await recordLoginAttempt(input.email, true);

      // Generate tokens
      const accessToken = await generateAccessToken(user.id);
      const refreshToken = await generateRefreshToken(user.id);

      // TODO: Store refresh token in Redis session

      return {
        success: true,
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          status: user.status,
          plan: user.plan,
        },
      };
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }

      console.error('Login error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Login failed',
      });
    }
  }),

  // Verify email
  verifyEmail: publicProcedure
    .input(verifyEmailSchema)
    .mutation(async ({ input }) => {
      try {
        // Find and validate token
        const [token] = await db
          .select()
          .from(verificationTokens)
          .where(
            and(
              eq(verificationTokens.token, input.token),
              eq(verificationTokens.type, 'email_verification')
            )
          )
          .limit(1);

        if (!token) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Invalid or expired verification token',
          });
        }

        // Check if token is expired
        if (token.expiresAt < new Date()) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Verification token has expired',
          });
        }

        // Check if already used
        if (token.usedAt) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Verification token has already been used',
          });
        }

        // Update user status and email verification
        await db
          .update(users)
          .set({
            status: 'active',
            emailVerified: true,
            updatedAt: new Date(),
          })
          .where(eq(users.id, token.userId));

        // Mark token as used
        await db
          .update(verificationTokens)
          .set({
            usedAt: new Date(),
          })
          .where(eq(verificationTokens.id, token.id));

        return {
          success: true,
          message: 'Email verified successfully. You can now log in.',
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('Email verification error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to verify email',
        });
      }
    }),

  // Resend verification email
  resendVerification: publicProcedure
    .input(resendVerificationSchema)
    .mutation(async ({ input }) => {
      try {
        // Find user
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, input.email))
          .limit(1);

        if (!user) {
          // Don't reveal if user exists (security)
          return {
            success: true,
            message: 'If the email exists, a verification link has been sent.',
          };
        }

        // Check if already verified
        if (user.emailVerified) {
          return {
            success: true,
            message: 'Email is already verified',
          };
        }

        // Generate new token
        const verificationToken = generateToken();
        const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await db.insert(verificationTokens).values({
          userId: user.id,
          token: verificationToken,
          type: 'email_verification',
          expiresAt: tokenExpiry,
        });

        // TODO: Send verification email

        return {
          success: true,
          message: 'Verification email has been sent',
        };
      } catch (error) {
        console.error('Resend verification error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to resend verification email',
        });
      }
    }),

  // Request password reset
  requestPasswordReset: publicProcedure
    .input(requestPasswordResetSchema)
    .mutation(async ({ input }) => {
      try {
        // Find user
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, input.email))
          .limit(1);

        if (!user) {
          // Don't reveal if user exists (security)
          return {
            success: true,
            message: 'If the email exists, a password reset link has been sent.',
          };
        }

        // Generate reset token
        const resetToken = generateToken();
        const tokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        await db.insert(verificationTokens).values({
          userId: user.id,
          token: resetToken,
          type: 'password_reset',
          expiresAt: tokenExpiry,
        });

        // TODO: Send password reset email

        return {
          success: true,
          message: 'Password reset link has been sent to your email',
        };
      } catch (error) {
        console.error('Request password reset error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to process password reset request',
        });
      }
    }),

  // Reset password
  resetPassword: publicProcedure
    .input(resetPasswordSchema)
    .mutation(async ({ input }) => {
      try {
        // Find and validate token
        const [token] = await db
          .select()
          .from(verificationTokens)
          .where(
            and(
              eq(verificationTokens.token, input.token),
              eq(verificationTokens.type, 'password_reset')
            )
          )
          .limit(1);

        if (!token) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Invalid or expired password reset token',
          });
        }

        // Check if expired
        if (token.expiresAt < new Date()) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Password reset token has expired',
          });
        }

        // Validate new password
        const passwordValidation = validatePasswordStrength(input.password);
        if (!passwordValidation.valid) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: passwordValidation.errors[0],
          });
        }

        // Hash new password
        const newPasswordHash = await hashPassword(input.password);

        // Update password
        await db
          .update(users)
          .set({
            passwordHash: newPasswordHash,
            updatedAt: new Date(),
          })
          .where(eq(users.id, token.userId));

        // Mark token as used
        await db
          .update(verificationTokens)
          .set({
            usedAt: new Date(),
          })
          .where(eq(verificationTokens.id, token.id));

        // TODO: Invalidate all sessions for this user

        return {
          success: true,
          message: 'Password has been reset successfully',
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('Reset password error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to reset password',
        });
      }
    }),

  // Logout
  logout: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      // TODO: Invalidate session in Redis
      // TODO: Invalidate refresh token

      return {
        success: true,
        message: 'Logged out successfully',
      };
    } catch (error) {
      console.error('Logout error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to logout',
      });
    }
  }),

  // Get current user
  me: protectedProcedure.query(async ({ ctx }) => {
    try {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, ctx.user.id))
        .limit(1);

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        status: user.status,
        plan: user.plan,
        heroPoints: user.heroPoints,
        emailVerified: user.emailVerified,
      };
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }

      console.error('Get current user error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch user',
      });
    }
  }),

  // Refresh token
  refresh: publicProcedure
    .input(refreshTokenSchema)
    .mutation(async ({ input }) => {
      try {
        const payload = await verifyRefreshToken(input.refreshToken);

        if (!payload.userId) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid refresh token',
          });
        }

        // Generate new access token
        const newAccessToken = await generateAccessToken(payload.userId);
        const newRefreshToken = await generateRefreshToken(payload.userId);

        return {
          success: true,
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('Refresh token error:', error);
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Failed to refresh token',
        });
      }
    }),
});
