# SPEC-ADMIN-001: Implementation Plan

## Overview

Implementation plan for the Admin Dashboard with user management, system monitoring, revenue tracking, and audit capabilities.

## Technology Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Framework | Next.js | 14+ |
| API | tRPC | 11.x |
| ORM | Drizzle | 0.33+ |
| Charts | Recharts | 2.x |
| UI | shadcn/ui | Latest |
| Styling | Tailwind CSS | 3.x |

## Implementation Phases

### Phase 1: Database Schema & Auth

**Duration**: Day 1

**Tasks**:
1. Create admin tables (admin_roles, admin_sessions, audit_logs, admin_notes)
2. Create error_logs table
3. Create webhook_events table
4. Create system_metrics table
5. Implement admin authentication middleware

**Schema**:
```typescript
// packages/database/src/schema/admin.ts
import { pgTable, text, integer, timestamp, index, boolean, real, jsonb } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { users } from './users';

export const adminRoles = pgTable('admin_roles', {
  userId: text('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  role: text('role').notNull().$type<'super_admin' | 'admin' | 'support' | 'viewer'>(),
  grantedBy: text('granted_by').references(() => users.id),
  grantedAt: timestamp('granted_at').defaultNow().notNull(),
});

export const adminSessions = pgTable('admin_sessions', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  ip: text('ip'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  lastActivityAt: timestamp('last_activity_at').defaultNow().notNull(),
}, (table) => ({
  tokenIdx: index('admin_session_token_idx').on(table.token),
  userIdIdx: index('admin_session_user_idx').on(table.userId),
}));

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

export const adminNotes = pgTable('admin_notes', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  adminId: text('admin_id').notNull().references(() => users.id),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userIdx: index('admin_notes_user_idx').on(table.userId),
}));

export const errorLogs = pgTable('error_logs', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  level: text('level').notNull().$type<'error' | 'warn' | 'info'>(),
  message: text('message').notNull(),
  stack: text('stack'),
  context: jsonb('context'),
  fingerprint: text('fingerprint'),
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

export const webhookEvents = pgTable('webhook_events', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  provider: text('provider').notNull(),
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

export const systemMetrics = pgTable('system_metrics', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  metricType: text('metric_type').notNull(),
  value: real('value').notNull(),
  metadata: jsonb('metadata'),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
}, (table) => ({
  typeTimestampIdx: index('metrics_type_timestamp_idx').on(table.metricType, table.timestamp),
}));
```

**Admin Auth Middleware**:
```typescript
// apps/web/src/middleware/admin.ts
import { db } from '@zhero/database';
import { adminRoles, adminSessions } from '@zhero/database/schema';
import { eq, and, gt } from 'drizzle-orm';

type AdminRole = 'super_admin' | 'admin' | 'support' | 'viewer';

const PERMISSIONS: Record<AdminRole, string[]> = {
  super_admin: ['*'],
  admin: ['users:read', 'users:write', 'metrics:read', 'revenue:read', 'logs:read'],
  support: ['users:read', 'users:write:limited', 'logs:read'],
  viewer: ['metrics:read', 'revenue:read'],
};

export async function validateAdminSession(token: string): Promise<{
  userId: string;
  role: AdminRole;
  permissions: string[];
} | null> {
  const [session] = await db
    .select()
    .from(adminSessions)
    .where(and(
      eq(adminSessions.token, token),
      gt(adminSessions.expiresAt, new Date())
    ));

  if (!session) return null;

  const [adminRole] = await db
    .select()
    .from(adminRoles)
    .where(eq(adminRoles.userId, session.userId));

  if (!adminRole) return null;

  // Update last activity
  await db
    .update(adminSessions)
    .set({ lastActivityAt: new Date() })
    .where(eq(adminSessions.id, session.id));

  return {
    userId: session.userId,
    role: adminRole.role as AdminRole,
    permissions: PERMISSIONS[adminRole.role as AdminRole],
  };
}

export function hasPermission(
  userPermissions: string[],
  requiredPermission: string
): boolean {
  if (userPermissions.includes('*')) return true;
  return userPermissions.includes(requiredPermission);
}
```

---

### Phase 2: Admin Services

**Duration**: Day 2

**Tasks**:
1. Create AdminService for user management
2. Create AuditService for logging
3. Create MetricsService for dashboard data
4. Create ErrorLogService for error tracking

**Files**:
```
packages/admin/src/
├── services/
│   ├── admin-service.ts
│   ├── audit-service.ts
│   ├── metrics-service.ts
│   └── error-service.ts
├── types.ts
└── index.ts
```

**Admin Service**:
```typescript
// packages/admin/src/services/admin-service.ts
import { db } from '@zhero/database';
import { users, countdowns, heroPointHistory, subscriptions, adminNotes } from '@zhero/database/schema';
import { eq, count, desc, like, and, gte, lte } from 'drizzle-orm';

export class AdminService {
  async getUsers(options: {
    page: number;
    limit: number;
    search?: string;
    status?: 'active' | 'disabled';
    subscription?: 'free' | 'premium';
  }) {
    const { page, limit, search, status, subscription } = options;
    const offset = (page - 1) * limit;

    const conditions = [];
    if (search) {
      conditions.push(like(users.email, `%${search}%`));
    }
    if (status) {
      conditions.push(eq(users.isDisabled, status === 'disabled'));
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [userList, totalCount] = await Promise.all([
      db
        .select({
          id: users.id,
          email: users.email,
          name: users.name,
          createdAt: users.createdAt,
          lastActiveAt: users.lastActiveAt,
          isDisabled: users.isDisabled,
          emailVerified: users.emailVerified,
          heroPoints: users.heroPoints,
        })
        .from(users)
        .where(where)
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ count: count() }).from(users).where(where),
    ]);

    return {
      users: userList,
      total: totalCount[0].count,
      hasMore: offset + userList.length < totalCount[0].count,
    };
  }

  async getUserDetail(userId: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    if (!user) throw new Error('User not found');

    // Get countdown stats
    const [countdownStats] = await db
      .select({
        total: count(),
        completed: count(countdowns.isCompleted),
      })
      .from(countdowns)
      .where(eq(countdowns.userId, userId));

    // Get recent admin notes
    const notes = await db
      .select()
      .from(adminNotes)
      .where(eq(adminNotes.userId, userId))
      .orderBy(desc(adminNotes.createdAt))
      .limit(10);

    return {
      ...user,
      countdowns: {
        total: countdownStats.total,
        completed: countdownStats.completed,
        active: countdownStats.total - countdownStats.completed,
        completionRate: countdownStats.total > 0
          ? (countdownStats.completed / countdownStats.total) * 100
          : 0,
      },
      notes,
    };
  }

  async disableUser(userId: string, adminId: string, reason: string) {
    await db
      .update(users)
      .set({ isDisabled: true })
      .where(eq(users.id, userId));

    // Log audit
    await this.logAudit(adminId, 'user.disable', 'user', userId, { reason });
  }

  async enableUser(userId: string, adminId: string) {
    await db
      .update(users)
      .set({ isDisabled: false })
      .where(eq(users.id, userId));

    await this.logAudit(adminId, 'user.enable', 'user', userId, {});
  }

  async addNote(userId: string, adminId: string, content: string) {
    const [note] = await db
      .insert(adminNotes)
      .values({
        userId,
        adminId,
        content,
      })
      .returning();

    await this.logAudit(adminId, 'user.note.add', 'user', userId, { noteId: note.id });

    return note;
  }

  private async logAudit(
    adminId: string,
    action: string,
    targetType: string,
    targetId: string,
    details: Record<string, any>,
    ip?: string
  ) {
    await db.insert(auditLogs).values({
      adminId,
      action,
      targetType,
      targetId,
      details,
      ip,
    });
  }
}

export const adminService = new AdminService();
```

**Metrics Service**:
```typescript
// packages/admin/src/services/metrics-service.ts
import { db } from '@zhero/database';
import { users, countdowns, subscriptions, heroPointHistory } from '@zhero/database/schema';
import { count, eq, gte, and, sql } from 'drizzle-orm';

export class MetricsService {
  async getDashboardOverview() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    // User metrics
    const [totalUsers] = await db.select({ count: count() }).from(users);
    const [newUsersWeek] = await db
      .select({ count: count() })
      .from(users)
      .where(gte(users.createdAt, weekAgo));
    const [premiumUsers] = await db
      .select({ count: count() })
      .from(subscriptions)
      .where(eq(subscriptions.status, 'active'));

    // Countdown metrics
    const [totalCountdowns] = await db.select({ count: count() }).from(countdowns);
    const [activeCountdowns] = await db
      .select({ count: count() })
      .from(countdowns)
      .where(eq(countdowns.isCompleted, false));
    const [completedToday] = await db
      .select({ count: count() })
      .from(countdowns)
      .where(and(
        eq(countdowns.isCompleted, true),
        gte(countdowns.completedAt, today)
      ));

    return {
      users: {
        total: totalUsers[0].count,
        newThisWeek: newUsersWeek[0].count,
        premiumCount: premiumUsers[0].count,
        conversionRate: totalUsers[0].count > 0
          ? (premiumUsers[0].count / totalUsers[0].count) * 100
          : 0,
      },
      countdowns: {
        total: totalCountdowns[0].count,
        activeCount: activeCountdowns[0].count,
        completedToday: completedToday[0].count,
        completionRate: totalCountdowns[0].count > 0
          ? ((totalCountdowns[0].count - activeCountdowns[0].count) / totalCountdowns[0].count) * 100
          : 0,
      },
    };
  }

  async getPerformanceMetrics(period: 'hour' | 'day' | 'week') {
    const periodStart = this.getPeriodStart(period);

    const metrics = await db
      .select({
        metricType: systemMetrics.metricType,
        avgValue: sql`AVG(${systemMetrics.value})`,
        maxValue: sql`MAX(${systemMetrics.value})`,
        minValue: sql`MIN(${systemMetrics.value})`,
      })
      .from(systemMetrics)
      .where(gte(systemMetrics.timestamp, periodStart))
      .groupBy(systemMetrics.metricType);

    return metrics.reduce((acc, m) => {
      acc[m.metricType] = {
        avg: m.avgValue,
        max: m.maxValue,
        min: m.minValue,
      };
      return acc;
    }, {} as Record<string, any>);
  }

  private getPeriodStart(period: 'hour' | 'day' | 'week'): Date {
    const now = new Date();
    switch (period) {
      case 'hour':
        return new Date(now.getTime() - 60 * 60 * 1000);
      case 'day':
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }
  }
}

export const metricsService = new MetricsService();
```

---

### Phase 3: LemonSqueezy Integration

**Duration**: Day 2-3

**Tasks**:
1. Set up LemonSqueezy SDK
2. Create webhook handler
3. Implement revenue metrics
4. Create subscription management

**Files**:
```
packages/payments/src/
├── lemonsqueezy/
│   ├── client.ts
│   ├── webhooks.ts
│   └── types.ts
├── services/
│   └── subscription-service.ts
└── index.ts
```

**LemonSqueezy Client**:
```typescript
// packages/payments/src/lemonsqueezy/client.ts
const LEMONSQUEEZY_API_URL = 'https://api.lemonsqueezy.com/v1';

export class LemonSqueezyClient {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async fetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${LEMONSQUEEZY_API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Accept': 'application/vnd.api+json',
        'Content-Type': 'application/vnd.api+json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`LemonSqueezy API error: ${response.statusText}`);
    }

    return response.json();
  }

  async getSubscription(subscriptionId: string) {
    return this.fetch<any>(`/subscriptions/${subscriptionId}`);
  }

  async getCustomer(customerId: string) {
    return this.fetch<any>(`/customers/${customerId}`);
  }

  async getOrders(params?: { customerId?: string }) {
    const query = params?.customerId
      ? `?filter[customer_id]=${params.customerId}`
      : '';
    return this.fetch<any>(`/orders${query}`);
  }

  async getSubscriptions(params?: { status?: string }) {
    const query = params?.status
      ? `?filter[status]=${params.status}`
      : '';
    return this.fetch<any>(`/subscriptions${query}`);
  }
}

export const lemonSqueezy = new LemonSqueezyClient(
  process.env.LEMONSQUEEZY_API_KEY!
);
```

**Webhook Handler**:
```typescript
// packages/payments/src/lemonsqueezy/webhooks.ts
import crypto from 'crypto';
import { db } from '@zhero/database';
import { subscriptions, webhookEvents, users } from '@zhero/database/schema';
import { eq } from 'drizzle-orm';

const WEBHOOK_SECRET = process.env.LEMONSQUEEZY_WEBHOOK_SECRET!;

export function verifyWebhookSignature(
  payload: string,
  signature: string
): boolean {
  const hmac = crypto.createHmac('sha256', WEBHOOK_SECRET);
  const digest = hmac.update(payload).digest('hex');
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(digest)
  );
}

interface LemonSqueezyWebhook {
  meta: {
    event_name: string;
    custom_data?: { user_id?: string };
  };
  data: {
    id: string;
    type: string;
    attributes: Record<string, any>;
  };
}

export async function handleWebhook(event: LemonSqueezyWebhook) {
  const { event_name } = event.meta;
  const userId = event.meta.custom_data?.user_id;

  // Store webhook event
  await db.insert(webhookEvents).values({
    provider: 'lemonsqueezy',
    eventType: event_name,
    payload: event,
  });

  switch (event_name) {
    case 'subscription_created':
      await handleSubscriptionCreated(event, userId);
      break;
    case 'subscription_updated':
      await handleSubscriptionUpdated(event);
      break;
    case 'subscription_cancelled':
      await handleSubscriptionCancelled(event);
      break;
    case 'subscription_payment_success':
      await handlePaymentSuccess(event);
      break;
    case 'subscription_payment_failed':
      await handlePaymentFailed(event);
      break;
    case 'subscription_payment_refunded':
      await handlePaymentRefunded(event);
      break;
  }
}

async function handleSubscriptionCreated(
  event: LemonSqueezyWebhook,
  userId?: string
) {
  if (!userId) return;

  const { attributes } = event.data;

  await db.insert(subscriptions).values({
    userId,
    lemonSqueezyId: event.data.id,
    status: attributes.status,
    productId: String(attributes.product_id),
    variantId: String(attributes.variant_id),
    customerId: String(attributes.customer_id),
    currentPeriodStart: new Date(attributes.current_period_start),
    currentPeriodEnd: new Date(attributes.current_period_end),
  });
}

async function handleSubscriptionUpdated(event: LemonSqueezyWebhook) {
  const { attributes } = event.data;

  await db
    .update(subscriptions)
    .set({
      status: attributes.status,
      currentPeriodStart: new Date(attributes.current_period_start),
      currentPeriodEnd: new Date(attributes.current_period_end),
      updatedAt: new Date(),
    })
    .where(eq(subscriptions.lemonSqueezyId, event.data.id));
}

async function handleSubscriptionCancelled(event: LemonSqueezyWebhook) {
  const { attributes } = event.data;

  await db
    .update(subscriptions)
    .set({
      status: 'cancelled',
      cancelledAt: new Date(),
      endsAt: attributes.ends_at ? new Date(attributes.ends_at) : null,
      updatedAt: new Date(),
    })
    .where(eq(subscriptions.lemonSqueezyId, event.data.id));
}

async function handlePaymentSuccess(event: LemonSqueezyWebhook) {
  // Log successful payment, update metrics
  console.log('Payment success:', event.data.id);
}

async function handlePaymentFailed(event: LemonSqueezyWebhook) {
  // Log failed payment, potentially notify admin
  console.log('Payment failed:', event.data.id);
}

async function handlePaymentRefunded(event: LemonSqueezyWebhook) {
  // Log refund
  console.log('Payment refunded:', event.data.id);
}
```

---

### Phase 4: Admin UI Components

**Duration**: Day 3-4

**Tasks**:
1. Create admin layout with sidebar
2. Build dashboard overview page
3. Create user list and detail pages
4. Build revenue charts and tables
5. Create error log viewer

**Files**:
```
apps/web/src/app/admin/
├── layout.tsx
├── page.tsx (dashboard)
├── users/
│   ├── page.tsx
│   └── [id]/page.tsx
├── revenue/
│   └── page.tsx
├── errors/
│   └── page.tsx
├── audit/
│   └── page.tsx
└── settings/
    └── page.tsx

apps/web/src/components/admin/
├── sidebar.tsx
├── header.tsx
├── stats-card.tsx
├── user-table.tsx
├── revenue-chart.tsx
├── error-list.tsx
├── audit-log.tsx
└── index.ts
```

**Admin Layout**:
```typescript
// apps/web/src/app/admin/layout.tsx
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { AdminSidebar } from '@/components/admin/sidebar';
import { AdminHeader } from '@/components/admin/header';
import { validateAdminAccess } from '@/lib/admin-auth';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();

  if (!session?.user) {
    redirect('/login?callbackUrl=/admin');
  }

  const adminAccess = await validateAdminAccess(session.user.id);

  if (!adminAccess) {
    redirect('/');
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <AdminSidebar role={adminAccess.role} />
      <div className="lg:pl-64">
        <AdminHeader user={session.user} role={adminAccess.role} />
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
```

**Dashboard Page**:
```typescript
// apps/web/src/app/admin/page.tsx
'use client';

import { api } from '@/lib/trpc';
import { StatsCard } from '@/components/admin/stats-card';
import { RevenueChart } from '@/components/admin/revenue-chart';
import { RecentActivity } from '@/components/admin/recent-activity';
import { Users, Calendar, Trophy, DollarSign } from 'lucide-react';

export default function AdminDashboard() {
  const { data: overview, isLoading } = api.admin.dashboard.useQuery();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Users"
          value={overview?.users.total ?? 0}
          icon={Users}
          description={`+${overview?.users.newThisWeek ?? 0} this week`}
        />
        <StatsCard
          title="Active Countdowns"
          value={overview?.countdowns.activeCount ?? 0}
          icon={Calendar}
          description={`${overview?.countdowns.completedToday ?? 0} completed today`}
        />
        <StatsCard
          title="Premium Users"
          value={overview?.users.premiumCount ?? 0}
          icon={Trophy}
          description={`${overview?.users.conversionRate?.toFixed(1) ?? 0}% conversion`}
        />
        <StatsCard
          title="MRR"
          value={`$${overview?.revenue?.mrr ?? 0}`}
          icon={DollarSign}
          description="Monthly recurring"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Revenue (Last 30 days)</h2>
          <RevenueChart />
        </div>

        <div className="bg-card rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
          <RecentActivity />
        </div>
      </div>
    </div>
  );
}
```

**Stats Card Component**:
```typescript
// apps/web/src/components/admin/stats-card.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
}

export function StatsCard({ title, value, icon: Icon, description }: StatsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}
```

**User Table**:
```typescript
// apps/web/src/components/admin/user-table.tsx
'use client';

import { useState } from 'react';
import { api } from '@/lib/trpc';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, Search } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';

export function UserTable() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = api.admin.users.list.useQuery({
    page,
    limit: 20,
    search: search || undefined,
  });

  const disableUser = api.admin.users.disable.useMutation();
  const enableUser = api.admin.users.enable.useMutation();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Hero Points</TableHead>
            <TableHead>Created</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <Link
                  href={`/admin/users/${user.id}`}
                  className="font-medium hover:underline"
                >
                  {user.email}
                </Link>
              </TableCell>
              <TableCell>
                {user.isDisabled ? (
                  <Badge variant="destructive">Disabled</Badge>
                ) : user.emailVerified ? (
                  <Badge variant="default">Active</Badge>
                ) : (
                  <Badge variant="secondary">Unverified</Badge>
                )}
              </TableCell>
              <TableCell>{user.heroPoints}</TableCell>
              <TableCell>
                {new Date(user.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/admin/users/${user.id}`}>View Details</Link>
                    </DropdownMenuItem>
                    {user.isDisabled ? (
                      <DropdownMenuItem
                        onClick={() => enableUser.mutate({ userId: user.id })}
                      >
                        Enable Account
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        onClick={() => disableUser.mutate({
                          userId: user.id,
                          reason: 'Admin action',
                        })}
                        className="text-destructive"
                      >
                        Disable Account
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {data && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(page - 1) * 20 + 1} to {Math.min(page * 20, data.total)} of {data.total}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => p + 1)}
              disabled={!data.hasMore}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
```

---

### Phase 5: tRPC Router

**Duration**: Day 4

**Tasks**:
1. Create admin tRPC router
2. Add authorization checks
3. Implement all endpoints

**Router**:
```typescript
// apps/web/src/server/trpc/routers/admin.ts
import { z } from 'zod';
import { router, adminProcedure, superAdminProcedure } from '../trpc';
import { adminService, metricsService, auditService } from '@zhero/admin';
import { lemonSqueezy } from '@zhero/payments';

export const adminRouter = router({
  dashboard: adminProcedure
    .query(async () => {
      return metricsService.getDashboardOverview();
    }),

  users: router({
    list: adminProcedure
      .input(z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
        search: z.string().optional(),
        status: z.enum(['active', 'disabled']).optional(),
        subscription: z.enum(['free', 'premium']).optional(),
      }))
      .query(async ({ input }) => {
        return adminService.getUsers(input);
      }),

    detail: adminProcedure
      .input(z.object({ userId: z.string() }))
      .query(async ({ input }) => {
        return adminService.getUserDetail(input.userId);
      }),

    disable: adminProcedure
      .input(z.object({
        userId: z.string(),
        reason: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        await adminService.disableUser(input.userId, ctx.admin.userId, input.reason);
        return { success: true };
      }),

    enable: adminProcedure
      .input(z.object({ userId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        await adminService.enableUser(input.userId, ctx.admin.userId);
        return { success: true };
      }),

    addNote: adminProcedure
      .input(z.object({
        userId: z.string(),
        content: z.string().min(1).max(1000),
      }))
      .mutation(async ({ ctx, input }) => {
        return adminService.addNote(input.userId, ctx.admin.userId, input.content);
      }),

    impersonate: superAdminProcedure
      .input(z.object({ userId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        return adminService.createImpersonationSession(
          input.userId,
          ctx.admin.userId
        );
      }),
  }),

  revenue: router({
    overview: adminProcedure
      .input(z.object({
        period: z.enum(['day', 'week', 'month', 'year']).default('month'),
      }))
      .query(async ({ input }) => {
        return metricsService.getRevenueMetrics(input.period);
      }),

    transactions: adminProcedure
      .input(z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
      }))
      .query(async ({ input }) => {
        return metricsService.getTransactions(input);
      }),
  }),

  errors: router({
    list: adminProcedure
      .input(z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
        level: z.enum(['error', 'warn', 'info']).optional(),
        resolved: z.boolean().optional(),
      }))
      .query(async ({ input }) => {
        return metricsService.getErrors(input);
      }),

    resolve: adminProcedure
      .input(z.object({ errorId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        await metricsService.resolveError(input.errorId, ctx.admin.userId);
        return { success: true };
      }),
  }),

  audit: router({
    list: adminProcedure
      .input(z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(50),
        adminId: z.string().optional(),
        action: z.string().optional(),
      }))
      .query(async ({ input }) => {
        return auditService.getAuditLogs(input);
      }),
  }),

  metrics: router({
    performance: adminProcedure
      .input(z.object({
        period: z.enum(['hour', 'day', 'week']).default('day'),
      }))
      .query(async ({ input }) => {
        return metricsService.getPerformanceMetrics(input.period);
      }),
  }),
});
```

---

### Phase 6: Testing & Polish

**Duration**: Day 5

**Tasks**:
1. Write unit tests for admin services
2. Write integration tests for admin routes
3. Add loading states and error handling
4. Polish UI and accessibility
5. Set up initial super_admin account

---

## Environment Variables

```env
# LemonSqueezy
LEMONSQUEEZY_API_KEY=your-api-key
LEMONSQUEEZY_WEBHOOK_SECRET=your-webhook-secret
LEMONSQUEEZY_STORE_ID=your-store-id

# Umami (optional, for embed)
UMAMI_SHARE_URL=https://your-umami-instance/share/xxx

# Admin
ADMIN_IP_WHITELIST=127.0.0.1,your-ip  # Optional
```

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Admin privilege escalation | Critical | Role-based access, audit trail |
| Data exposure | High | Mask sensitive data by default |
| Audit log tampering | High | Immutable logs, separate storage |
| LemonSqueezy webhook failures | Medium | Idempotent handling, retry queue |

---

## Definition of Done

- [ ] Admin authentication working
- [ ] Dashboard with key metrics
- [ ] User list with search/filter
- [ ] User detail with actions
- [ ] Revenue tracking from LemonSqueezy
- [ ] Error log viewer
- [ ] Audit trail capturing all actions
- [ ] All admin actions require proper role
- [ ] Unit tests passing
- [ ] Integration tests passing
