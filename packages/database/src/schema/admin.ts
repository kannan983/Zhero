import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  jsonb,
  pgEnum,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { users } from './users';

export const adminRoleEnum = pgEnum('admin_role', [
  'super_admin',
  'admin',
  'support',
  'viewer',
]);

export const auditActionEnum = pgEnum('audit_action', [
  'user_disabled',
  'user_enabled',
  'user_password_reset',
  'premium_granted',
  'premium_revoked',
  'note_added',
  'config_updated',
  'webhook_processed',
  'error_resolved',
  'impersonation_started',
  'impersonation_ended',
]);

export const errorLevelEnum = pgEnum('error_level', [
  'debug',
  'info',
  'warning',
  'error',
  'critical',
]);

/**
 * Admin roles table - tracks which users have admin access and what role they have
 */
export const adminRoles = pgTable(
  'admin_roles',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: adminRoleEnum('role').notNull(),
    grantedBy: text('granted_by').references(() => users.id, { onDelete: 'set null' }),
    grantedAt: timestamp('granted_at', { withTimezone: true }).defaultNow().notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    revokedBy: text('revoked_by').references(() => users.id, { onDelete: 'set null' }),
  },
  (table) => ({
    userIdIdx: index('admin_roles_user_id_idx').on(table.userId),
    roleIdx: index('admin_roles_role_idx').on(table.role),
    activeIdx: index('admin_roles_active_idx').on(table.userId, table.revokedAt),
  })
);

export type AdminRole = typeof adminRoles.$inferSelect;
export type NewAdminRole = typeof adminRoles.$inferInsert;

/**
 * Admin sessions table - tracks active admin sessions separately from user sessions
 */
export const adminSessions = pgTable(
  'admin_sessions',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    token: text('token').notNull().unique(),
    ip: text('ip'),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    lastActivityAt: timestamp('last_activity_at', { withTimezone: true }).defaultNow().notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
  },
  (table) => ({
    userIdIdx: index('admin_sessions_user_id_idx').on(table.userId),
    tokenIdx: uniqueIndex('admin_sessions_token_idx').on(table.token),
    expiresAtIdx: index('admin_sessions_expires_at_idx').on(table.expiresAt),
    activeIdx: index('admin_sessions_active_idx').on(table.userId, table.revokedAt),
  })
);

export type AdminSession = typeof adminSessions.$inferSelect;
export type NewAdminSession = typeof adminSessions.$inferInsert;

/**
 * Audit logs table - records all admin actions for compliance
 */
export const auditLogs = pgTable(
  'audit_logs',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    adminId: text('admin_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    action: auditActionEnum('action').notNull(),
    targetType: text('target_type'),
    targetId: text('target_id'),
    details: jsonb('details'),
    ip: text('ip'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    adminIdIdx: index('audit_logs_admin_id_idx').on(table.adminId),
    actionIdx: index('audit_logs_action_idx').on(table.action),
    targetIdx: index('audit_logs_target_idx').on(table.targetType, table.targetId),
    createdAtIdx: index('audit_logs_created_at_idx').on(table.createdAt),
  })
);

export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;

/**
 * Admin notes table - allows admins to add internal notes on users
 */
export const adminNotes = pgTable(
  'admin_notes',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    adminId: text('admin_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    content: text('content').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index('admin_notes_user_id_idx').on(table.userId),
    adminIdIdx: index('admin_notes_admin_id_idx').on(table.adminId),
  })
);

export type AdminNote = typeof adminNotes.$inferSelect;
export type NewAdminNote = typeof adminNotes.$inferInsert;

/**
 * Error logs table - centralized error tracking and monitoring
 */
export const errorLogs = pgTable(
  'error_logs',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    level: errorLevelEnum('level').notNull(),
    message: text('message').notNull(),
    stack: text('stack'),
    context: jsonb('context'),
    fingerprint: text('fingerprint'),
    count: integer('count').default(1).notNull(),
    firstOccurrence: timestamp('first_occurrence', { withTimezone: true }).defaultNow().notNull(),
    lastOccurrence: timestamp('last_occurrence', { withTimezone: true }).defaultNow().notNull(),
    resolved: boolean('resolved').default(false).notNull(),
    resolvedBy: text('resolved_by').references(() => users.id, { onDelete: 'set null' }),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    levelIdx: index('error_logs_level_idx').on(table.level),
    fingerprintIdx: index('error_logs_fingerprint_idx').on(table.fingerprint),
    resolvedIdx: index('error_logs_resolved_idx').on(table.resolved),
    lastOccurrenceIdx: index('error_logs_last_occurrence_idx').on(table.lastOccurrence),
  })
);

export type ErrorLog = typeof errorLogs.$inferSelect;
export type NewErrorLog = typeof errorLogs.$inferInsert;

/**
 * Webhook events table - logs all incoming webhook events
 */
export const webhookEvents = pgTable(
  'webhook_events',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    provider: text('provider').notNull(),
    eventType: text('event_type').notNull(),
    payload: jsonb('payload').notNull(),
    processed: boolean('processed').default(false).notNull(),
    processedAt: timestamp('processed_at', { withTimezone: true }),
    error: text('error'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    providerIdx: index('webhook_events_provider_idx').on(table.provider),
    eventTypeIdx: index('webhook_events_event_type_idx').on(table.eventType),
    processedIdx: index('webhook_events_processed_idx').on(table.processed),
    createdAtIdx: index('webhook_events_created_at_idx').on(table.createdAt),
  })
);

export type WebhookEvent = typeof webhookEvents.$inferSelect;
export type NewWebhookEvent = typeof webhookEvents.$inferInsert;

/**
 * System metrics table - tracks system performance metrics
 */
export const systemMetrics = pgTable(
  'system_metrics',
  {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    metricType: text('metric_type').notNull(),
    value: integer('value').notNull(),
    metadata: jsonb('metadata'),
    timestamp: timestamp('timestamp', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    metricTypeIdx: index('system_metrics_metric_type_idx').on(table.metricType),
    timestampIdx: index('system_metrics_timestamp_idx').on(table.timestamp),
  })
);

export type SystemMetric = typeof systemMetrics.$inferSelect;
export type NewSystemMetric = typeof systemMetrics.$inferInsert;
