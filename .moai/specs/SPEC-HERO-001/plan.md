# SPEC-HERO-001: Implementation Plan

## Overview

Implementation plan for the Hero Points gamification system with streaks, history tracking, and real-time display.

## Technology Stack

| Component | Technology | Version |
|-----------|------------|---------|
| ORM | Drizzle | 0.33+ |
| API | tRPC | 11.x |
| State | Zustand | 4.x |
| Animation | Framer Motion | 11.x |

## Implementation Phases

### Phase 1: Database Schema

**Duration**: Day 1

**Tasks**:
1. Create hero_point_history table
2. Add heroPoints field to users table
3. Add streak tracking fields
4. Create indexes for performance

**Schema**:
```typescript
// packages/database/src/schema/hero-points.ts
import { pgTable, text, integer, timestamp, index } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { users } from './users';
import { countdowns } from './countdowns';

export const heroPointHistory = pgTable('hero_point_history', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  points: integer('points').notNull(),
  reason: text('reason').notNull(), // 'early_completion' | 'streak_bonus' | 'first_completion'
  countdownId: text('countdown_id').references(() => countdowns.id, { onDelete: 'set null' }),
  countdownTitle: text('countdown_title'), // Denormalized for history display
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('hero_points_user_id_idx').on(table.userId),
  createdAtIdx: index('hero_points_created_at_idx').on(table.createdAt),
}));

// Add to users table
// heroPoints: integer('hero_points').default(0).notNull(),
// currentStreak: integer('current_streak').default(0).notNull(),
// longestStreak: integer('longest_streak').default(0).notNull(),
// hasCompletedFirst: boolean('has_completed_first').default(false).notNull(),

export type HeroPointHistory = typeof heroPointHistory.$inferSelect;
```

---

### Phase 2: Hero Points Service

**Duration**: Day 1-2

**Tasks**:
1. Create HeroPointsService class
2. Implement awardCompletion logic
3. Implement streak calculation
4. Add transaction support

**Files**:
```
packages/hero-points/src/
├── service.ts
├── calculator.ts
├── types.ts
└── index.ts
```

**Implementation**:
```typescript
// packages/hero-points/src/service.ts
import { db } from '@zhero/database';
import { users, heroPointHistory } from '@zhero/database/schema';
import { eq, desc, and, count } from 'drizzle-orm';

export interface AwardResult {
  totalAwarded: number;
  breakdown: {
    earlyCompletion: number;
    streakBonus: number;
    firstCompletion: number;
  };
  newTotal: number;
  newStreak: number;
}

export class HeroPointsService {
  async awardCompletion(
    userId: string,
    completedEarly: boolean,
    countdownId: string,
    countdownTitle: string
  ): Promise<AwardResult> {
    return await db.transaction(async (tx) => {
      // Get current user state
      const [user] = await tx
        .select()
        .from(users)
        .where(eq(users.id, userId));

      if (!user) throw new Error('User not found');

      let totalAwarded = 0;
      const breakdown = {
        earlyCompletion: 0,
        streakBonus: 0,
        firstCompletion: 0,
      };

      // First completion bonus (one-time)
      if (!user.hasCompletedFirst) {
        breakdown.firstCompletion = 1;
        totalAwarded += 1;

        await tx.insert(heroPointHistory).values({
          userId,
          points: 1,
          reason: 'first_completion',
          countdownId,
          countdownTitle,
        });

        await tx.update(users)
          .set({ hasCompletedFirst: true })
          .where(eq(users.id, userId));
      }

      let newStreak = user.currentStreak;

      if (completedEarly) {
        // Award early completion point
        breakdown.earlyCompletion = 1;
        totalAwarded += 1;

        await tx.insert(heroPointHistory).values({
          userId,
          points: 1,
          reason: 'early_completion',
          countdownId,
          countdownTitle,
        });

        // Update streak
        newStreak = user.currentStreak + 1;

        // Check for streak bonus (every 3 completions)
        if (newStreak > 0 && newStreak % 3 === 0) {
          breakdown.streakBonus = 2;
          totalAwarded += 2;

          await tx.insert(heroPointHistory).values({
            userId,
            points: 2,
            reason: 'streak_bonus',
            countdownId,
            countdownTitle,
          });
        }
      } else {
        // Late completion - reset streak
        newStreak = 0;
      }

      // Update user totals
      const newTotal = user.heroPoints + totalAwarded;
      const newLongestStreak = Math.max(user.longestStreak, newStreak);

      await tx.update(users)
        .set({
          heroPoints: newTotal,
          currentStreak: newStreak,
          longestStreak: newLongestStreak,
        })
        .where(eq(users.id, userId));

      return {
        totalAwarded,
        breakdown,
        newTotal,
        newStreak,
      };
    });
  }

  async getTotal(userId: string): Promise<number> {
    const [user] = await db
      .select({ heroPoints: users.heroPoints })
      .from(users)
      .where(eq(users.id, userId));

    return user?.heroPoints ?? 0;
  }

  async getHistory(
    userId: string,
    options: { limit: number; offset: number }
  ): Promise<{ history: HeroPointHistory[]; hasMore: boolean }> {
    const { limit, offset } = options;

    const history = await db
      .select()
      .from(heroPointHistory)
      .where(eq(heroPointHistory.userId, userId))
      .orderBy(desc(heroPointHistory.createdAt))
      .limit(limit + 1)
      .offset(offset);

    const hasMore = history.length > limit;
    if (hasMore) history.pop();

    return { history, hasMore };
  }

  async getStreakInfo(userId: string) {
    const [user] = await db
      .select({
        currentStreak: users.currentStreak,
        longestStreak: users.longestStreak,
      })
      .from(users)
      .where(eq(users.id, userId));

    if (!user) throw new Error('User not found');

    // Calculate stats from history
    const [onTimeCount] = await db
      .select({ count: count() })
      .from(heroPointHistory)
      .where(and(
        eq(heroPointHistory.userId, userId),
        eq(heroPointHistory.reason, 'early_completion')
      ));

    // Calculate next bonus milestone
    const nextBonusAt = 3 - (user.currentStreak % 3);

    return {
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      nextBonusAt,
      totalOnTime: onTimeCount.count,
    };
  }
}

export const heroPointsService = new HeroPointsService();
```

---

### Phase 3: tRPC Integration

**Duration**: Day 2

**Tasks**:
1. Create heroPoints tRPC router
2. Integrate with countdown completion
3. Add real-time updates

**Router**:
```typescript
// apps/web/src/server/trpc/routers/hero-points.ts
import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { heroPointsService } from '@zhero/hero-points';

export const heroPointsRouter = router({
  total: protectedProcedure
    .query(async ({ ctx }) => {
      const total = await heroPointsService.getTotal(ctx.user.id);
      return { total };
    }),

  history: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(50).default(10),
      offset: z.number().min(0).default(0),
    }))
    .query(async ({ ctx, input }) => {
      return heroPointsService.getHistory(ctx.user.id, input);
    }),

  streak: protectedProcedure
    .query(async ({ ctx }) => {
      return heroPointsService.getStreakInfo(ctx.user.id);
    }),
});
```

**Integration with Countdown Completion**:
```typescript
// In countdown.complete mutation
const result = await heroPointsService.awardCompletion(
  ctx.user.id,
  completedEarly,
  input.id,
  existing.title
);

// Return points info with completion response
return {
  countdown: updated,
  heroPoints: result,
};
```

---

### Phase 4: UI Components

**Duration**: Day 3

**Tasks**:
1. Create HeroPoints display component
2. Create points animation (floating +1)
3. Create streak indicator
4. Create history modal

**Files**:
```
apps/web/src/components/hero-points/
├── hero-points-badge.tsx
├── points-award-animation.tsx
├── streak-indicator.tsx
├── history-modal.tsx
└── index.ts
```

**Badge Component**:
```typescript
// apps/web/src/components/hero-points/hero-points-badge.tsx
'use client';

import { api } from '@/lib/trpc';
import { Star } from 'lucide-react';

export function HeroPointsBadge() {
  const { data } = api.heroPoints.total.useQuery();

  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-100 dark:bg-yellow-900/30 rounded-full">
      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
      <span className="font-semibold text-yellow-700 dark:text-yellow-400">
        {data?.total ?? 0}
      </span>
    </div>
  );
}
```

**Award Animation**:
```typescript
// apps/web/src/components/hero-points/points-award-animation.tsx
'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface PointsAwardAnimationProps {
  points: number;
  isStreak?: boolean;
  onComplete?: () => void;
}

export function PointsAwardAnimation({
  points,
  isStreak,
  onComplete,
}: PointsAwardAnimationProps) {
  if (points === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -30 }}
        onAnimationComplete={onComplete}
        className={`fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2
          text-2xl font-bold ${isStreak ? 'text-purple-500' : 'text-yellow-500'}`}
      >
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 0.3 }}
        >
          +{points} {isStreak ? 'Streak Bonus!' : 'Hero Point'}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
```

**Streak Indicator**:
```typescript
// apps/web/src/components/hero-points/streak-indicator.tsx
'use client';

import { Flame } from 'lucide-react';
import { api } from '@/lib/trpc';

export function StreakIndicator() {
  const { data } = api.heroPoints.streak.useQuery();

  if (!data || data.currentStreak === 0) return null;

  return (
    <div className="flex items-center gap-1 text-orange-500">
      <Flame className="w-4 h-4" />
      <span className="font-semibold">{data.currentStreak}</span>
      <span className="text-xs text-muted-foreground">
        ({data.nextBonusAt} to bonus)
      </span>
    </div>
  );
}
```

---

### Phase 5: Integration & Testing

**Duration**: Day 4

**Tasks**:
1. Integrate with countdown completion flow
2. Add real-time updates via socket
3. Write unit tests for point calculation
4. Write integration tests for award flow

**Test Cases**:
```typescript
// packages/hero-points/src/__tests__/service.test.ts
describe('HeroPointsService', () => {
  describe('awardCompletion', () => {
    it('awards 1 point for early completion', async () => {
      const result = await service.awardCompletion(userId, true, countdownId, 'Test');
      expect(result.breakdown.earlyCompletion).toBe(1);
      expect(result.totalAwarded).toBe(1);
    });

    it('awards 0 points for late completion', async () => {
      const result = await service.awardCompletion(userId, false, countdownId, 'Test');
      expect(result.totalAwarded).toBe(0);
    });

    it('awards streak bonus at 3 completions', async () => {
      // Complete 3 on time
      await service.awardCompletion(userId, true, 'c1', 'Test');
      await service.awardCompletion(userId, true, 'c2', 'Test');
      const result = await service.awardCompletion(userId, true, 'c3', 'Test');

      expect(result.breakdown.streakBonus).toBe(2);
      expect(result.totalAwarded).toBe(3); // 1 + 2
    });

    it('resets streak on late completion', async () => {
      // Build streak
      await service.awardCompletion(userId, true, 'c1', 'Test');
      await service.awardCompletion(userId, true, 'c2', 'Test');

      // Late completion
      const result = await service.awardCompletion(userId, false, 'c3', 'Test');

      expect(result.newStreak).toBe(0);
    });

    it('awards first completion bonus once', async () => {
      // First completion
      const result1 = await service.awardCompletion(userId, false, 'c1', 'Test');
      expect(result1.breakdown.firstCompletion).toBe(1);

      // Second completion
      const result2 = await service.awardCompletion(userId, false, 'c2', 'Test');
      expect(result2.breakdown.firstCompletion).toBe(0);
    });
  });
});
```

---

## Environment Variables

```env
# No new env vars needed for this SPEC
```

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Race condition in awards | High | Transaction isolation |
| Points drift from history | Medium | Reconciliation check |
| Streak calculation error | Medium | Unit tests |

---

## Definition of Done

- [ ] Database schema migrated
- [ ] HeroPointsService implemented
- [ ] tRPC router complete
- [ ] UI components built
- [ ] Integration with countdown completion
- [ ] Unit tests passing
- [ ] Integration tests passing
- [ ] Points display in header
- [ ] Streak indicator working
