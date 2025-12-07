import { pgTable, text, timestamp, pgEnum, index } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { users } from './users';

export const tokenTypeEnum = pgEnum('token_type', [
  'email_verification',
  'password_reset',
]);

export const verificationTokens = pgTable(
  'verification_tokens',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    token: text('token').notNull().unique(),
    type: tokenTypeEnum('type').notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    usedAt: timestamp('used_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index('token_user_id_idx').on(table.userId),
    tokenIdx: index('token_idx').on(table.token),
    expiresAtIdx: index('token_expires_at_idx').on(table.expiresAt),
  })
);

export type VerificationToken = typeof verificationTokens.$inferSelect;
export type NewVerificationToken = typeof verificationTokens.$inferInsert;
