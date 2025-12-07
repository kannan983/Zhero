# SPEC-ADMIN-001: Admin Dashboard

---
id: SPEC-ADMIN-001
version: 1.0.0
status: draft
created: 2024-12-06
updated: 2024-12-06
author: Alfred SuperAgent
priority: P2
---

## HISTORY

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2024-12-06 | Alfred SuperAgent | Initial specification |

---

## Overview

This specification defines the Admin Dashboard for Zhero, providing comprehensive administrative capabilities including user management, system monitoring, business metrics, and revenue tracking via LemonSqueezy integration.

## Context

As a freemium application handling payments, Zhero requires:
- User management and support capabilities
- System health monitoring
- Business intelligence and analytics
- Revenue tracking from LemonSqueezy
- Error tracking and debugging tools
- Integration with existing Umami analytics

## Dependencies

- **SPEC-AUTH-001**: Admin authentication and authorization
- **SPEC-COUNTDOWN-001**: Countdown data for statistics
- **SPEC-HERO-001**: Hero Points data for engagement metrics
- **LemonSqueezy**: Payment provider integration
- **Umami**: Self-hosted analytics (external)

---

## Functional Requirements

### FR-1: Admin Authentication (MUST)

**FR-1.1**: Admin access SHALL require:
- Valid user account with admin role
- Separate admin session (not shared with main app)
- IP whitelist option (configurable)

**FR-1.2**: Admin roles:
```typescript
type AdminRole = 'super_admin' | 'admin' | 'support' | 'viewer';

const permissions = {
  super_admin: ['*'], // All permissions
  admin: ['users:read', 'users:write', 'metrics:read', 'revenue:read', 'logs:read'],
  support: ['users:read', 'users:write:limited', 'logs:read'],
  viewer: ['metrics:read', 'revenue:read'],
};
```

**FR-1.3**: Admin sessions SHALL:
- Expire after 1 hour of inactivity
- Require re-authentication for sensitive actions
- Log all admin actions to audit trail

### FR-2: Dashboard Overview (MUST)

**FR-2.1**: Dashboard home SHALL display key metrics:
```typescript
interface DashboardOverview {
  users: {
    total: number;
    activeToday: number;
    newThisWeek: number;
    premiumCount: number;
    conversionRate: number; // % free -> premium
  };
  countdowns: {
    total: number;
    activeCount: number;
    completedToday: number;
    completionRate: number;
  };
  revenue: {
    mtdRevenue: number; // Month-to-date
    mrr: number; // Monthly recurring revenue
    arpu: number; // Average revenue per user
    churnRate: number;
  };
  system: {
    activeConnections: number;
    errorRate: number;
    avgResponseTime: number;
    uptime: number;
  };
}
```

**FR-2.2**: Dashboard SHALL include:
- Real-time metrics update (every 30s)
- Quick action buttons (view users, view errors)
- Recent activity feed

### FR-3: User Management (MUST)

**FR-3.1**: User list SHALL support:
- Pagination (20 per page)
- Search by email, name
- Filter by: status, subscription, created date
- Sort by: created, last active, subscription status

**FR-3.2**: User detail view SHALL display:
```typescript
interface AdminUserDetail {
  // Basic info
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
  lastActiveAt: Date;
  emailVerified: boolean;

  // Subscription
  subscriptionStatus: 'free' | 'premium' | 'cancelled';
  subscriptionStartDate: Date | null;
  subscriptionEndDate: Date | null;
  lemonSqueezyCustomerId: string | null;

  // Usage stats
  countdowns: {
    total: number;
    active: number;
    completed: number;
    completionRate: number;
  };
  heroPoints: number;
  currentStreak: number;

  // Admin actions
  actions: AdminAction[];
  notes: AdminNote[];
}
```

**FR-3.3**: Admin actions on users:
- Disable/Enable account
- Reset password (sends reset email)
- Grant/Revoke premium (manual override)
- Add admin note
- View user's countdowns
- Impersonate (super_admin only, with audit)

**FR-3.4**: User impersonation (super_admin):
- Generates temporary session
- All actions logged with "impersonated_by"
- Auto-expires after 15 minutes
- Red banner shown during impersonation

### FR-4: Revenue & Subscription Tracking (MUST)

**FR-4.1**: LemonSqueezy integration SHALL provide:
```typescript
interface RevenueMetrics {
  // Current period
  mtdRevenue: number;
  mtdTransactions: number;

  // Recurring
  mrr: number; // Monthly recurring revenue
  arr: number; // Annual recurring revenue

  // Subscriptions
  activeSubscriptions: number;
  newSubscriptions: number; // This month
  cancellations: number; // This month
  churnRate: number;

  // Per-user metrics
  arpu: number; // Average revenue per user
  ltv: number; // Customer lifetime value

  // Refunds
  refundCount: number;
  refundAmount: number;
}
```

**FR-4.2**: Revenue dashboard SHALL include:
- Revenue chart (daily/weekly/monthly)
- Subscription growth chart
- Churn analysis
- Recent transactions list
- Failed payment alerts

**FR-4.3**: Webhook handling from LemonSqueezy:
- `subscription_created`
- `subscription_updated`
- `subscription_cancelled`
- `subscription_payment_success`
- `subscription_payment_failed`
- `subscription_payment_refunded`

**FR-4.4**: Transaction list SHALL show:
- Customer email
- Amount
- Status (success, failed, refunded)
- Subscription type
- Date
- LemonSqueezy order ID (linked)

### FR-5: System Monitoring (MUST)

**FR-5.1**: Error tracking SHALL capture:
```typescript
interface ErrorLog {
  id: string;
  timestamp: Date;
  level: 'error' | 'warn' | 'info';
  message: string;
  stack?: string;
  context: {
    userId?: string;
    endpoint?: string;
    method?: string;
    userAgent?: string;
    ip?: string;
  };
  count: number; // Grouped error count
  firstOccurrence: Date;
  lastOccurrence: Date;
  resolved: boolean;
}
```

**FR-5.2**: Error dashboard SHALL provide:
- Recent errors (last 24h)
- Error grouping by message/stack
- Error frequency chart
- Quick filters (level, resolved status)
- Mark as resolved action

**FR-5.3**: Performance metrics SHALL track:
```typescript
interface PerformanceMetrics {
  // API performance
  avgResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;

  // Endpoints breakdown
  slowestEndpoints: Array<{
    endpoint: string;
    avgTime: number;
    callCount: number;
  }>;

  // Database
  dbQueryTime: number;
  activeConnections: number;

  // Redis
  cacheHitRate: number;
  redisMemoryUsage: number;

  // Server
  cpuUsage: number;
  memoryUsage: number;
  uptime: number;
}
```

**FR-5.4**: Performance dashboard SHALL include:
- Response time chart (last 24h)
- Slowest endpoints table
- Resource usage gauges
- Alert indicators

### FR-6: Business Analytics (MUST)

**FR-6.1**: User analytics SHALL track:
```typescript
interface UserAnalytics {
  // Acquisition
  signupsDaily: number[];
  signupsBySource: Record<string, number>;

  // Activation
  verificationRate: number;
  firstCountdownRate: number;

  // Engagement
  dauMau: number; // Daily/Monthly active users ratio
  avgSessionDuration: number;
  avgCountdownsPerUser: number;

  // Retention
  d1Retention: number;
  d7Retention: number;
  d30Retention: number;

  // Conversion
  freeToTrialRate: number;
  trialToPaidRate: number;
}
```

**FR-6.2**: Countdown analytics SHALL track:
- Total countdowns created (over time)
- Completion rate trends
- Average countdown duration
- Popular countdown categories (if any)
- Hero Points awarded over time

**FR-6.3**: Umami integration:
- Embed Umami dashboard iframe
- Quick link to full Umami analytics
- Key metrics pulled into admin overview

### FR-7: Audit Trail (MUST)

**FR-7.1**: Audit log SHALL capture:
```typescript
interface AuditEntry {
  id: string;
  timestamp: Date;
  adminId: string;
  adminEmail: string;
  action: string; // 'user.disable', 'subscription.grant', etc.
  targetType: 'user' | 'subscription' | 'system';
  targetId: string | null;
  details: Record<string, any>;
  ip: string;
}
```

**FR-7.2**: Audit log SHALL be:
- Immutable (no edits or deletes)
- Searchable by admin, action, target
- Filterable by date range
- Exportable (CSV)

### FR-8: System Configuration (SHOULD)

**FR-8.1**: Configurable settings:
```typescript
interface SystemConfig {
  // Limits
  freeCountdownLimit: number;
  maxCountdownsPerUser: number;

  // Features
  maintenanceMode: boolean;
  registrationEnabled: boolean;

  // Notifications
  adminAlertEmail: string;
  errorThreshold: number; // Errors/hour to trigger alert

  // Rate limits (view only, change requires deploy)
  rateLimits: Record<string, number>;
}
```

**FR-8.2**: Maintenance mode SHALL:
- Show maintenance page to users
- Allow admin access
- Display estimated return time

---

## Non-Functional Requirements

### NFR-1: Security (MUST)

**NFR-1.1**: Admin panel SHALL:
- Use separate subdomain (admin.zhero.app)
- Require HTTPS
- Implement CSRF protection
- Log all requests

**NFR-1.2**: Sensitive data (emails, IPs) SHALL be partially masked by default.

**NFR-1.3**: Admin sessions MUST be invalidated on:
- Password change
- Role change
- Manual logout from any device

### NFR-2: Performance (SHOULD)

**NFR-2.1**: Dashboard load SHOULD be under 1 second.

**NFR-2.2**: User list pagination SHOULD be under 200ms.

**NFR-2.3**: Metrics SHOULD be cached (30-60s TTL).

### NFR-3: Availability (SHOULD)

**NFR-3.1**: Admin panel SHOULD be accessible even during partial outages.

**NFR-3.2**: Core metrics SHOULD have fallback/degraded mode.

---

## Interface Requirements

### Database Schema

```typescript
// Admin roles
export const adminRoles = pgTable('admin_roles', {
  userId: text('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  role: text('role').notNull(), // 'super_admin' | 'admin' | 'support' | 'viewer'
  grantedBy: text('granted_by').references(() => users.id),
  grantedAt: timestamp('granted_at').defaultNow().notNull(),
});

// Admin sessions (separate from user sessions)
export const adminSessions = pgTable('admin_sessions', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull(),
  ip: text('ip'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  lastActivityAt: timestamp('last_activity_at').defaultNow().notNull(),
});

// Audit trail
export const auditLogs = pgTable('audit_logs', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  adminId: text('admin_id').notNull().references(() => users.id),
  action: text('action').notNull(),
  targetType: text('target_type'),
  targetId: text('target_id'),
  details: jsonb('details'),
  ip: text('ip'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  adminIdx: index('audit_admin_idx').on(table.adminId),
  createdAtIdx: index('audit_created_at_idx').on(table.createdAt),
  actionIdx: index('audit_action_idx').on(table.action),
}));

// Admin notes on users
export const adminNotes = pgTable('admin_notes', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  adminId: text('admin_id').notNull().references(() => users.id),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userIdx: index('admin_notes_user_idx').on(table.userId),
}));

// Error logs
export const errorLogs = pgTable('error_logs', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  level: text('level').notNull(),
  message: text('message').notNull(),
  stack: text('stack'),
  context: jsonb('context'),
  fingerprint: text('fingerprint'), // For grouping similar errors
  count: integer('count').default(1).notNull(),
  firstOccurrence: timestamp('first_occurrence').defaultNow().notNull(),
  lastOccurrence: timestamp('last_occurrence').defaultNow().notNull(),
  resolved: boolean('resolved').default(false).notNull(),
  resolvedBy: text('resolved_by').references(() => users.id),
  resolvedAt: timestamp('resolved_at'),
}, (table) => ({
  levelIdx: index('error_level_idx').on(table.level),
  fingerprintIdx: index('error_fingerprint_idx').on(table.fingerprint),
  lastOccurrenceIdx: index('error_last_occurrence_idx').on(table.lastOccurrence),
}));

// LemonSqueezy webhook events
export const webhookEvents = pgTable('webhook_events', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  provider: text('provider').notNull(), // 'lemonsqueezy'
  eventType: text('event_type').notNull(),
  payload: jsonb('payload').notNull(),
  processed: boolean('processed').default(false).notNull(),
  processedAt: timestamp('processed_at'),
  error: text('error'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  providerEventIdx: index('webhook_provider_event_idx').on(table.provider, table.eventType),
  processedIdx: index('webhook_processed_idx').on(table.processed),
}));

// System metrics (time-series for charts)
export const systemMetrics = pgTable('system_metrics', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  metricType: text('metric_type').notNull(), // 'response_time', 'error_count', etc.
  value: real('value').notNull(),
  metadata: jsonb('metadata'),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
}, (table) => ({
  typeTimestampIdx: index('metrics_type_timestamp_idx').on(table.metricType, table.timestamp),
}));
```

### tRPC Router

```typescript
// admin router (requires admin role)
admin.dashboard
  Input: {}
  Output: DashboardOverview

admin.users.list
  Input: { page: number, limit: number, search?: string, filters?: UserFilters }
  Output: { users: AdminUser[], total: number, hasMore: boolean }

admin.users.detail
  Input: { userId: string }
  Output: AdminUserDetail

admin.users.disable
  Input: { userId: string, reason: string }
  Output: { success: boolean }

admin.users.enable
  Input: { userId: string }
  Output: { success: boolean }

admin.users.resetPassword
  Input: { userId: string }
  Output: { success: boolean }

admin.users.grantPremium
  Input: { userId: string, duration: 'month' | 'year' | 'lifetime', reason: string }
  Output: { success: boolean }

admin.users.addNote
  Input: { userId: string, content: string }
  Output: AdminNote

admin.users.impersonate
  Input: { userId: string }
  Output: { sessionToken: string, expiresAt: Date }

admin.revenue.overview
  Input: { period: 'day' | 'week' | 'month' | 'year' }
  Output: RevenueMetrics

admin.revenue.transactions
  Input: { page: number, limit: number, filters?: TransactionFilters }
  Output: { transactions: Transaction[], total: number }

admin.errors.list
  Input: { page: number, limit: number, level?: string, resolved?: boolean }
  Output: { errors: ErrorLog[], total: number }

admin.errors.resolve
  Input: { errorId: string }
  Output: { success: boolean }

admin.metrics.performance
  Input: { period: 'hour' | 'day' | 'week' }
  Output: PerformanceMetrics

admin.audit.list
  Input: { page: number, limit: number, filters?: AuditFilters }
  Output: { entries: AuditEntry[], total: number }

admin.config.get
  Input: {}
  Output: SystemConfig

admin.config.update
  Input: Partial<SystemConfig>
  Output: SystemConfig
```

### LemonSqueezy Webhook Handler

```typescript
// Webhook endpoint: POST /api/webhooks/lemonsqueezy
interface LemonSqueezyWebhook {
  meta: {
    event_name: string;
    custom_data: { user_id: string };
  };
  data: {
    id: string;
    attributes: {
      status: string;
      customer_id: number;
      product_id: number;
      variant_id: number;
      // ... more fields
    };
  };
}

// Events to handle:
// - subscription_created: Link user to subscription
// - subscription_updated: Update status
// - subscription_cancelled: Mark cancelled, set end date
// - subscription_payment_success: Log transaction
// - subscription_payment_failed: Alert, update status
// - subscription_payment_refunded: Log refund
```

---

## Design Constraints

### DC-1: Technology

- Next.js App Router for admin UI
- tRPC for API (same as main app)
- Separate layout/route group (/admin/*)
- shadcn/ui components (consistent with main app)
- Recharts for data visualization

### DC-2: Deployment

- Same deployment as main app
- Admin routes protected by middleware
- No separate build required

### DC-3: External Dependencies

- LemonSqueezy API for revenue data
- Umami (self-hosted) for analytics embed
- No additional third-party monitoring (use built-in)

---

## Acceptance Criteria

### AC-1: Admin Login

**GIVEN** I am a user with admin role
**WHEN** I navigate to /admin
**THEN** I should be prompted to authenticate
**AND** after successful auth, I should see the admin dashboard
**AND** my session should be logged in audit trail

### AC-2: User Management

**GIVEN** I am an admin viewing user list
**WHEN** I search for "test@example.com"
**THEN** I should see matching users
**AND** I can click to view user details
**AND** I can disable/enable the account

### AC-3: Revenue Tracking

**GIVEN** LemonSqueezy webhook fires for new subscription
**WHEN** webhook is received
**THEN** subscription should be linked to user
**AND** revenue metrics should update
**AND** transaction should appear in list

### AC-4: Error Monitoring

**GIVEN** an API error occurs
**WHEN** I view the errors dashboard
**THEN** I should see the error with context
**AND** I can mark it as resolved
**AND** similar errors should be grouped

### AC-5: Audit Trail

**GIVEN** I disable a user account
**WHEN** I check audit log
**THEN** my action should be recorded
**AND** entry should show admin, target, timestamp, IP

---

## Out of Scope

- Mobile admin app
- Real-time alerts (push/SMS) - Email alerts only
- A/B testing dashboard
- Feature flag management
- Multi-tenant admin

---

## References

- [LemonSqueezy Webhooks](https://docs.lemonsqueezy.com/api/webhooks)
- [LemonSqueezy API](https://docs.lemonsqueezy.com/api)
- [Umami Analytics](https://umami.is/docs)
