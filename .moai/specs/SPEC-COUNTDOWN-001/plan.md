# SPEC-COUNTDOWN-001: Implementation Plan

## Overview

Implementation plan for Countdown CRUD operations using tRPC, Drizzle ORM, and real-time sync.

## Technology Stack

| Component | Technology | Version |
|-----------|------------|---------|
| API Layer | tRPC | 11.x |
| ORM | Drizzle | 0.33+ |
| Validation | Zod | 3.x |
| Real-time | WebSocket (socket.io) | 4.x |
| State Management | Zustand | 4.x |
| Data Fetching | TanStack Query | 5.x |

## Implementation Phases

### Phase 1: Database Schema

**Duration**: Day 1

**Tasks**:
1. Create `countdowns` table schema with Drizzle
2. Set up indexes for performance
3. Generate and run migration

**Schema**:
```typescript
// packages/database/src/schema/countdowns.ts
import { pgTable, text, timestamp, boolean, index } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { users } from './users';

export const countdowns = pgTable('countdowns', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  title: text('title').notNull(),
  description: text('description'),
  targetDate: timestamp('target_date', { withTimezone: true }).notNull(),

  color: text('color').default('#6366f1').notNull(),
  icon: text('icon'),

  isCompleted: boolean('is_completed').default(false).notNull(),
  completedAt: timestamp('completed_at'),
  completedEarly: boolean('completed_early'),
  isPinned: boolean('is_pinned').default(false).notNull(),
  isArchived: boolean('is_archived').default(false).notNull(),

  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),

  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('countdown_user_id_idx').on(table.userId),
  targetDateIdx: index('countdown_target_date_idx').on(table.targetDate),
  statusIdx: index('countdown_status_idx').on(table.userId, table.isCompleted, table.isArchived),
}));

export type Countdown = typeof countdowns.$inferSelect;
export type NewCountdown = typeof countdowns.$inferInsert;
```

---

### Phase 2: tRPC Router

**Duration**: Day 2-3

**Tasks**:
1. Create countdown tRPC router
2. Implement list procedure with filtering
3. Implement get single countdown
4. Implement create with free tier validation
5. Implement update with ownership check
6. Implement delete with plan-based behavior
7. Implement complete with password verification
8. Implement count for limit display

**Files**:
```
apps/web/src/server/trpc/routers/
├── countdown.ts
└── index.ts (add to app router)
```

**Implementation**:
```typescript
// apps/web/src/server/trpc/routers/countdown.ts
import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';
import { eq, and, desc, asc } from 'drizzle-orm';
import { countdowns } from '@zhero/database';
import { verifyPassword } from '@zhero/auth';

const FREE_TIER_LIMIT = 5;

const createSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  targetDate: z.date().refine(d => d > new Date(), 'Target date must be in future'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  icon: z.string().optional(),
});

const updateSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional().nullable(),
  targetDate: z.date().optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  icon: z.string().optional().nullable(),
  isPinned: z.boolean().optional(),
});

export const countdownRouter = router({
  list: protectedProcedure
    .input(z.object({
      status: z.enum(['all', 'active', 'completed']).default('active'),
      sort: z.enum(['targetDate', 'createdAt', 'title']).default('targetDate'),
      order: z.enum(['asc', 'desc']).default('asc'),
    }))
    .query(async ({ ctx, input }) => {
      const { db, user } = ctx;
      const { status, sort, order } = input;

      let query = db.select().from(countdowns)
        .where(and(
          eq(countdowns.userId, user.id),
          eq(countdowns.isArchived, false),
          status === 'active' ? eq(countdowns.isCompleted, false) :
          status === 'completed' ? eq(countdowns.isCompleted, true) : undefined
        ));

      // Apply sorting
      const orderFn = order === 'asc' ? asc : desc;
      query = query.orderBy(orderFn(countdowns[sort]));

      const items = await query;
      const activeCount = items.filter(c => !c.isCompleted).length;

      return {
        countdowns: items,
        count: items.length,
        activeCount,
        limit: user.plan === 'FREE' ? FREE_TIER_LIMIT : null,
      };
    }),

  get: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const countdown = await ctx.db.query.countdowns.findFirst({
        where: and(
          eq(countdowns.id, input.id),
          eq(countdowns.userId, ctx.user.id)
        ),
      });

      if (!countdown) {
        throw new TRPCError({ code: 'NOT_FOUND' });
      }

      return countdown;
    }),

  create: protectedProcedure
    .input(createSchema)
    .mutation(async ({ ctx, input }) => {
      const { db, user } = ctx;

      // Check free tier limit
      if (user.plan === 'FREE') {
        const activeCount = await db.select({ count: count() })
          .from(countdowns)
          .where(and(
            eq(countdowns.userId, user.id),
            eq(countdowns.isCompleted, false),
            eq(countdowns.isArchived, false)
          ));

        if (activeCount[0].count >= FREE_TIER_LIMIT) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: `Free plan limit reached (${FREE_TIER_LIMIT}/${FREE_TIER_LIMIT} active countdowns)`,
          });
        }
      }

      const [countdown] = await db.insert(countdowns)
        .values({
          ...input,
          userId: user.id,
        })
        .returning();

      // Emit real-time event
      ctx.emit('countdown:created', countdown);

      return countdown;
    }),

  update: protectedProcedure
    .input(updateSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;

      const existing = await ctx.db.query.countdowns.findFirst({
        where: and(
          eq(countdowns.id, id),
          eq(countdowns.userId, ctx.user.id)
        ),
      });

      if (!existing) {
        throw new TRPCError({ code: 'NOT_FOUND' });
      }

      // Cannot update target date if completed
      if (existing.isCompleted && data.targetDate) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cannot change target date of completed countdown',
        });
      }

      // Handle pinning (only one can be pinned)
      if (data.isPinned === true) {
        await ctx.db.update(countdowns)
          .set({ isPinned: false })
          .where(and(
            eq(countdowns.userId, ctx.user.id),
            eq(countdowns.isPinned, true)
          ));
      }

      const [updated] = await ctx.db.update(countdowns)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(countdowns.id, id))
        .returning();

      ctx.emit('countdown:updated', updated);

      return updated;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.query.countdowns.findFirst({
        where: and(
          eq(countdowns.id, input.id),
          eq(countdowns.userId, ctx.user.id)
        ),
      });

      if (!existing) {
        throw new TRPCError({ code: 'NOT_FOUND' });
      }

      if (ctx.user.plan === 'PREMIUM') {
        // Soft delete for premium (archive)
        await ctx.db.update(countdowns)
          .set({ isArchived: true, updatedAt: new Date() })
          .where(eq(countdowns.id, input.id));
      } else {
        // Hard delete for free
        await ctx.db.delete(countdowns)
          .where(eq(countdowns.id, input.id));
      }

      ctx.emit('countdown:deleted', { id: input.id });

      return { success: true };
    }),

  complete: protectedProcedure
    .input(z.object({
      id: z.string(),
      password: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify password
      const isValid = await verifyPassword(input.password, ctx.user.passwordHash);
      if (!isValid) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid password',
        });
      }

      const existing = await ctx.db.query.countdowns.findFirst({
        where: and(
          eq(countdowns.id, input.id),
          eq(countdowns.userId, ctx.user.id)
        ),
      });

      if (!existing) {
        throw new TRPCError({ code: 'NOT_FOUND' });
      }

      if (existing.isCompleted) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Countdown already completed',
        });
      }

      const now = new Date();
      const completedEarly = now < existing.targetDate;

      const [updated] = await ctx.db.update(countdowns)
        .set({
          isCompleted: true,
          completedAt: now,
          completedEarly,
          updatedAt: now,
        })
        .where(eq(countdowns.id, input.id))
        .returning();

      // Award Hero Points (delegated to SPEC-HERO-001)
      const heroPoints = await ctx.heroService.awardCompletion(ctx.user.id, completedEarly);

      ctx.emit('countdown:completed', { countdown: updated, heroPoints });

      return { countdown: updated, heroPoints };
    }),

  count: protectedProcedure
    .query(async ({ ctx }) => {
      const stats = await ctx.db
        .select({
          active: count(and(
            eq(countdowns.isCompleted, false),
            eq(countdowns.isArchived, false)
          )),
          completed: count(eq(countdowns.isCompleted, true)),
        })
        .from(countdowns)
        .where(eq(countdowns.userId, ctx.user.id));

      return {
        active: stats[0].active,
        completed: stats[0].completed,
        limit: ctx.user.plan === 'FREE' ? FREE_TIER_LIMIT : null,
        isPremium: ctx.user.plan === 'PREMIUM',
      };
    }),
});
```

---

### Phase 3: Frontend Components

**Duration**: Day 3-4

**Tasks**:
1. Countdown form component (create/edit)
2. Countdown card component
3. Countdown list component
4. Delete confirmation modal
5. Complete task modal with password
6. Free tier limit indicator

**Files**:
```
apps/web/src/components/countdown/
├── countdown-form.tsx
├── countdown-card.tsx
├── countdown-list.tsx
├── delete-modal.tsx
├── complete-modal.tsx
└── tier-limit.tsx
```

---

### Phase 4: Real-time Sync

**Duration**: Day 4-5

**Tasks**:
1. Set up WebSocket connection
2. Implement event emitters in tRPC context
3. Create client-side event listeners
4. Update Zustand store on events
5. Handle reconnection

**Files**:
```
apps/web/src/lib/
├── socket.ts           # Socket.io client
└── realtime-provider.tsx

packages/realtime/
├── src/
│   ├── server.ts       # Socket.io server
│   └── events.ts       # Event type definitions
└── package.json
```

---

### Phase 5: Testing

**Duration**: Day 5

**Tasks**:
1. Unit tests for business logic
2. Integration tests for tRPC procedures
3. E2E tests for CRUD flows

**Test Cases**:
- Create countdown success
- Create countdown exceeds limit
- Update own countdown
- Update other user's countdown (should fail)
- Delete countdown (free vs premium)
- Complete countdown with valid password
- Complete countdown with invalid password
- Pin countdown (unpin previous)

---

## Environment Variables

```env
# Already from SPEC-AUTH-001
DATABASE_URL=postgresql://...
REDIS_URL=redis://...

# WebSocket
WS_PORT=3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Race condition on pin | Low | Use transaction |
| Count inaccuracy | Medium | Use count() in transaction |
| Real-time disconnect | Medium | Reconnection logic + polling fallback |

---

## Definition of Done

- [ ] Database migration applied
- [ ] All tRPC procedures implemented
- [ ] Frontend components complete
- [ ] Real-time sync working
- [ ] Free tier limit enforced
- [ ] Complete task with password working
- [ ] Unit tests passing
- [ ] E2E tests for critical paths
