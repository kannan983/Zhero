import {
  pgTable,
  text,
  timestamp,
  boolean,
  index,
} from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { users } from './users';

export const countdowns = pgTable(
  'countdowns',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    title: text('title').notNull(),
    description: text('description'),
    targetDate: timestamp('target_date', { withTimezone: true }).notNull(),

    // Customization
    color: text('color').default('#6366f1').notNull(),
    icon: text('icon'),

    // Status
    isCompleted: boolean('is_completed').default(false).notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    completedEarly: boolean('completed_early'),
    isPinned: boolean('is_pinned').default(false).notNull(),
    isArchived: boolean('is_archived').default(false).notNull(),

    // Relations
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    // Timestamps
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    userIdIdx: index('countdown_user_id_idx').on(table.userId),
    targetDateIdx: index('countdown_target_date_idx').on(table.targetDate),
    statusIdx: index('countdown_status_idx').on(
      table.userId,
      table.isCompleted,
      table.isArchived
    ),
  })
);

export type Countdown = typeof countdowns.$inferSelect;
export type NewCountdown = typeof countdowns.$inferInsert;
