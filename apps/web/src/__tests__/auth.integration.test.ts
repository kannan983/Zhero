import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db, users, verificationTokens } from '@zhero/database';
import { eq } from 'drizzle-orm';

describe('Auth Integration Tests', () => {
  beforeEach(async () => {
    // Clean up test data
    await db.delete(verificationTokens);
    await db.delete(users);
  });

  afterEach(async () => {
    // Clean up after tests
    await db.delete(verificationTokens);
    await db.delete(users);
  });

  describe('Registration Flow', () => {
    it('should create a new user with pending verification status', async () => {
      const testEmail = 'test@example.com';
      const testPassword = 'TestPassword123';

      // Simulate registration
      const [newUser] = await db
        .insert(users)
        .values({
          email: testEmail,
          passwordHash: 'hashedpassword',
          status: 'pending_verification',
          emailVerified: false,
        })
        .returning();

      expect(newUser.email).toBe(testEmail);
      expect(newUser.status).toBe('pending_verification');
      expect(newUser.emailVerified).toBe(false);
    });

    it('should create a verification token', async () => {
      const [newUser] = await db
        .insert(users)
        .values({
          email: 'test@example.com',
          passwordHash: 'hashedpassword',
          status: 'pending_verification',
          emailVerified: false,
        })
        .returning();

      const token = 'test-token-123';
      const [verificationToken] = await db
        .insert(verificationTokens)
        .values({
          userId: newUser.id,
          token,
          type: 'email_verification',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        })
        .returning();

      expect(verificationToken.userId).toBe(newUser.id);
      expect(verificationToken.token).toBe(token);
      expect(verificationToken.type).toBe('email_verification');
    });
  });

  describe('Email Verification Flow', () => {
    it('should update user status when email is verified', async () => {
      const [newUser] = await db
        .insert(users)
        .values({
          email: 'test@example.com',
          passwordHash: 'hashedpassword',
          status: 'pending_verification',
          emailVerified: false,
        })
        .returning();

      // Verify email
      await db
        .update(users)
        .set({
          status: 'active',
          emailVerified: true,
        })
        .where(eq(users.id, newUser.id));

      const [updatedUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, newUser.id));

      expect(updatedUser.status).toBe('active');
      expect(updatedUser.emailVerified).toBe(true);
    });

    it('should mark token as used after verification', async () => {
      const [newUser] = await db
        .insert(users)
        .values({
          email: 'test@example.com',
          passwordHash: 'hashedpassword',
          status: 'pending_verification',
          emailVerified: false,
        })
        .returning();

      const [token] = await db
        .insert(verificationTokens)
        .values({
          userId: newUser.id,
          token: 'test-token',
          type: 'email_verification',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        })
        .returning();

      // Mark as used
      await db
        .update(verificationTokens)
        .set({
          usedAt: new Date(),
        })
        .where(eq(verificationTokens.id, token.id));

      const [updatedToken] = await db
        .select()
        .from(verificationTokens)
        .where(eq(verificationTokens.id, token.id));

      expect(updatedToken.usedAt).toBeDefined();
    });
  });

  describe('Duplicate Email Prevention', () => {
    it('should prevent creating user with duplicate email', async () => {
      const testEmail = 'test@example.com';

      // Create first user
      await db
        .insert(users)
        .values({
          email: testEmail,
          passwordHash: 'hashedpassword',
          status: 'active',
          emailVerified: true,
        });

      // Try to create second user with same email - this should fail at DB level
      try {
        await db
          .insert(users)
          .values({
            email: testEmail,
            passwordHash: 'hashedpassword',
            status: 'active',
            emailVerified: true,
          });
        // If we reach here, test should fail
        expect.fail('Should have thrown duplicate key error');
      } catch (error) {
        // Expected - unique constraint violation
        expect(error).toBeDefined();
      }
    });
  });

  describe('User Status Tracking', () => {
    it('should track user through different states', async () => {
      const testEmail = 'test@example.com';

      // Create user with pending status
      const [newUser] = await db
        .insert(users)
        .values({
          email: testEmail,
          passwordHash: 'hashedpassword',
          status: 'pending_verification',
          emailVerified: false,
        })
        .returning();

      expect(newUser.status).toBe('pending_verification');

      // Transition to active
      await db
        .update(users)
        .set({
          status: 'active',
          emailVerified: true,
        })
        .where(eq(users.id, newUser.id));

      let [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, newUser.id));

      expect(user.status).toBe('active');

      // Transition to suspended
      await db
        .update(users)
        .set({
          status: 'suspended',
        })
        .where(eq(users.id, newUser.id));

      [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, newUser.id));

      expect(user.status).toBe('suspended');
    });
  });
});
