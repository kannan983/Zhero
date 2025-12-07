import {
  pgTable,
  text,
  timestamp,
  boolean,
  index,
  jsonb,
} from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { users } from './users';
import { countdowns } from './countdowns';

/**
 * Stores Web Push API subscriptions for users
 * Used for sending push notifications to their devices
 */
export const pushSubscriptions = pgTable(
  'push_subscriptions',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    endpoint: text('endpoint').notNull(),
    p256dh: text('p256dh').notNull(),
    auth: text('auth').notNull(),
    deviceInfo: jsonb('device_info'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    userIdIdx: index('push_subscriptions_user_id_idx').on(table.userId),
    endpointIdx: index('push_subscriptions_endpoint_idx').on(table.endpoint),
  })
);

export type PushSubscription = typeof pushSubscriptions.$inferSelect;
export type NewPushSubscription = typeof pushSubscriptions.$inferInsert;

/**
 * Stores scheduled reminders for countdowns
 * Integrates with BullMQ for job scheduling
 */
export const reminders = pgTable(
  'reminders',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    countdownId: text('countdown_id')
      .notNull()
      .references(() => countdowns.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    sendAt: timestamp('send_at', { withTimezone: true }).notNull(),
    type: text('type')
      .notNull()
      .$type<'hour' | 'day' | 'week' | 'custom'>(),
    isSent: boolean('is_sent').default(false).notNull(),
    isCancelled: boolean('is_cancelled').default(false).notNull(),
    sentAt: timestamp('sent_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    countdownIdIdx: index('reminders_countdown_id_idx').on(table.countdownId),
    userIdIdx: index('reminders_user_id_idx').on(table.userId),
    sendAtIdx: index('reminders_send_at_idx').on(table.sendAt),
    statusIdx: index('reminders_status_idx').on(
      table.isSent,
      table.isCancelled
    ),
  })
);

export type Reminder = typeof reminders.$inferSelect;
export type NewReminder = typeof reminders.$inferInsert;

/**
 * Stores in-app notifications for users
 * Provides a notification center within the application
 */
export const notifications = pgTable(
  'notifications',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    body: text('body').notNull(),
    type: text('type')
      .notNull()
      .$type<'reminder' | 't-zero' | 'hero-points' | 'system'>(),
    isRead: boolean('is_read').default(false).notNull(),
    data: jsonb('data'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    userIdIdx: index('notifications_user_id_idx').on(table.userId),
    typeIdx: index('notifications_type_idx').on(table.type),
    isReadIdx: index('notifications_is_read_idx').on(table.isRead),
    createdAtIdx: index('notifications_created_at_idx').on(table.createdAt),
  })
);

export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;

/**
 * Stores user notification preferences
 * Controls which types of notifications are enabled per user
 */
export const notificationPreferences = pgTable(
  'notification_preferences',
  {
    userId: text('user_id')
      .primaryKey()
      .references(() => users.id, { onDelete: 'cascade' }),
    pushEnabled: boolean('push_enabled').default(true).notNull(),
    reminderNotifications: boolean('reminder_notifications').default(true).notNull(),
    completionNotifications: boolean('completion_notifications').default(true).notNull(),
    heroPointNotifications: boolean('hero_point_notifications').default(true).notNull(),
    marketingNotifications: boolean('marketing_notifications').default(false).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  }
);

export type NotificationPreferences = typeof notificationPreferences.$inferSelect;
export type NewNotificationPreferences = typeof notificationPreferences.$inferInsert;
