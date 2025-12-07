import {
  pgTable,
  text,
  integer,
  timestamp,
  pgEnum,
  index,
} from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { users } from './users';
import { countdowns } from './countdowns';

export const heroPointReasonEnum = pgEnum('hero_point_reason', [
  'early_completion',
  'streak_bonus',
  'first_completion',
]);

export const heroPointHistory = pgTable(
  'hero_point_history',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    points: integer('points').notNull(),
    reason: heroPointReasonEnum('reason').notNull(),
    countdownId: text('countdown_id').references(() => countdowns.id, {
      onDelete: 'set null',
    }),
    countdownTitle: text('countdown_title'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    userIdIdx: index('hero_points_user_id_idx').on(table.userId),
    createdAtIdx: index('hero_points_created_at_idx').on(table.createdAt),
    reasonIdx: index('hero_points_reason_idx').on(table.reason),
  })
);

export type HeroPointHistory = typeof heroPointHistory.$inferSelect;
export type NewHeroPointHistory = typeof heroPointHistory.$inferInsert;
