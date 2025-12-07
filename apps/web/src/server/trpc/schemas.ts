import { z } from 'zod';

// Password validation schema (reusable)
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain uppercase letter')
  .regex(/[a-z]/, 'Password must contain lowercase letter')
  .regex(/[0-9]/, 'Password must contain a number');

// Registration schema
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: passwordSchema,
  name: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

// Login schema
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;

// Email verification schema
export const verifyEmailSchema = z.object({
  token: z.string().min(1, 'Token is required'),
});

export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

// Resend verification schema
export const resendVerificationSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export type ResendVerificationInput = z.infer<
  typeof resendVerificationSchema
>;

// Password reset request schema
export const requestPasswordResetSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export type RequestPasswordResetInput = z.infer<
  typeof requestPasswordResetSchema
>;

// Password reset schema
export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: passwordSchema,
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// Refresh token schema
export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;

// Countdown schemas
export const createCountdownSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title too long'),
  description: z.string().max(1000, 'Description too long').optional(),
  targetDate: z.coerce.date().refine(
    (date) => date > new Date(),
    'Target date must be in the future'
  ),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color format').optional(),
  icon: z.string().optional(),
});

export type CreateCountdownInput = z.infer<typeof createCountdownSchema>;

export const updateCountdownSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title too long').optional(),
  description: z.string().max(1000, 'Description too long').optional(),
  targetDate: z.coerce.date().optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color format').optional(),
  icon: z.string().optional(),
  isPinned: z.boolean().optional(),
});

export type UpdateCountdownInput = z.infer<typeof updateCountdownSchema>;

export const completeCountdownSchema = z.object({
  password: z.string().min(1, 'Password is required'),
});

export type CompleteCountdownInput = z.infer<typeof completeCountdownSchema>;

export const countdownListSchema = z.object({
  includeArchived: z.boolean().optional(),
  includeCompleted: z.boolean().optional(),
  sort: z.enum(['targetDate', 'createdAt']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

export type CountdownListInput = z.infer<typeof countdownListSchema>;
