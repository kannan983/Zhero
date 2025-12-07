import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  pgEnum,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';

export const userStatusEnum = pgEnum('user_status', [
  'pending_verification',
  'active',
  'suspended',
]);

export const planEnum = pgEnum('plan', ['FREE', 'PREMIUM']);

export const users = pgTable(
  'users',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    email: text('email').notNull().unique(),
    name: text('name'),
    passwordHash: text('password_hash').notNull(),
    status: userStatusEnum('status').default('pending_verification').notNull(),
    plan: planEnum('plan').default('FREE').notNull(),
    planExpiresAt: timestamp('plan_expires_at'),
    emailVerified: boolean('email_verified').default(false).notNull(),
    isDisabled: boolean('is_disabled').default(false).notNull(),
    heroPoints: integer('hero_points').default(0).notNull(),
    currentStreak: integer('current_streak').default(0).notNull(),
    longestStreak: integer('longest_streak').default(0).notNull(),
    hasCompletedFirst: boolean('has_completed_first').default(false).notNull(),
    lastActiveAt: timestamp('last_active_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => ({
    emailIdx: uniqueIndex('email_idx').on(table.email),
  })
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
