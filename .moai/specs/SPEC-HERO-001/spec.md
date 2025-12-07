# SPEC-HERO-001: Hero Points Gamification System

---
id: SPEC-HERO-001
version: 1.0.0
status: draft
created: 2024-12-06
updated: 2024-12-06
author: Alfred SuperAgent
priority: P1
---

## HISTORY

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2024-12-06 | Alfred SuperAgent | Initial specification |

---

## Overview

This specification defines the Hero Points gamification system for Zhero. Hero Points reward users for completing countdowns on time, building streaks, and achieving milestones. The system encourages accountability without punishing late completions.

## Context

"Be the hero of your time" - Hero Points are the currency of achievement in Zhero:
- Earned by completing countdowns before deadline
- Bonus for maintaining streaks
- No penalty for late completion (0 points, not negative)
- Points persist forever (no expiration)
- Used for leaderboards and achievements (future)

## Dependencies

- **SPEC-AUTH-001**: User identity for points storage
- **SPEC-COUNTDOWN-001**: Countdown completion triggers points
- **SPEC-TIMER-001**: Determines if completion was early or late

---

## Functional Requirements

### FR-1: Points Award System (MUST)

**FR-1.1**: The system SHALL award Hero Points based on completion timing:
```
Early Completion (T < 0): +1 Hero Point
Late Completion (T > 0):   0 Hero Points
```

**FR-1.2**: The system SHALL award bonus points for streaks:
```
3+ consecutive on-time completions: +2 bonus Hero Points
```

**FR-1.3**: The system SHALL award first-time bonus:
```
First countdown ever completed: +1 Hero Point (one-time)
```

**FR-1.4**: Points SHALL be atomic - no fractional points.

**FR-1.5**: Points SHALL NOT be negative - completing late gives 0, not -1.

### FR-2: Points Storage (MUST)

**FR-2.1**: User's total Hero Points SHALL be stored in the users table:
```typescript
users.heroPoints: integer, default 0
```

**FR-2.2**: Individual point awards SHALL be stored in a history table:
```typescript
heroPointHistory {
  id: string
  userId: string
  points: number
  reason: 'early_completion' | 'streak_bonus' | 'first_completion'
  countdownId: string | null
  createdAt: Date
}
```

**FR-2.3**: History SHALL be retained indefinitely for audit and analytics.

### FR-3: Streak Calculation (MUST)

**FR-3.1**: A streak is defined as consecutive on-time completions without a late completion.

**FR-3.2**: Streak calculation:
```
currentStreak = count of consecutive completions where completedEarly = true
```

**FR-3.3**: WHEN user completes a countdown late, the streak SHALL reset to 0.

**FR-3.4**: WHEN user reaches 3 consecutive on-time completions, award +2 bonus.

**FR-3.5**: Streak bonus SHALL be awarded once per streak milestone:
```
Completions 1, 2: No bonus
Completion 3: +2 bonus
Completions 4, 5: No additional bonus
Completion 6: +2 bonus (new milestone at 6)
...etc (every 3)
```

### FR-4: First Completion Bonus (MUST)

**FR-4.1**: The system SHALL detect if user has never completed a countdown before.

**FR-4.2**: WHEN user completes their first countdown ever:
- Award +1 Hero Point for early OR late (one-time welcome bonus)
- Mark user as "has completed first countdown" flag

**FR-4.3**: First completion bonus is ONE-TIME only, not per-countdown.

### FR-5: Points Display (MUST)

**FR-5.1**: Total Hero Points SHALL be displayed in:
- User profile/avatar area
- Dashboard header
- Completion celebration modal

**FR-5.2**: Recent points history SHALL be accessible:
- Last 10 point awards
- Shows reason and timestamp

**FR-5.3**: Points display format:
```
Total: 47 Hero Points
Recent: +1 (Project Launch, early) - 2 hours ago
        +2 (Streak bonus!) - 2 hours ago
```

### FR-6: Points API (MUST)

**FR-6.1**: The system SHALL provide endpoints:
```
GET /api/hero-points/total     - Current total
GET /api/hero-points/history   - Point award history
GET /api/hero-points/streak    - Current streak info
```

**FR-6.2**: Streak info response:
```typescript
{
  currentStreak: number,
  longestStreak: number,
  nextBonusAt: number,  // completions until next +2
  totalOnTime: number,
  totalLate: number
}
```

### FR-7: Leaderboard (SHOULD - Phase 2)

**FR-7.1**: WHERE leaderboard feature is enabled, the system SHOULD:
- Show top 100 users by Hero Points
- Show user's rank
- Anonymize other users (show initials only)

**FR-7.2**: Leaderboard SHALL be opt-in (privacy setting).

---

## Non-Functional Requirements

### NFR-1: Consistency (MUST)

**NFR-1.1**: Points award MUST be transactional with countdown completion.

**NFR-1.2**: Points total MUST always equal sum of history entries.

**NFR-1.3**: No race conditions in concurrent completions.

### NFR-2: Performance (SHOULD)

**NFR-2.1**: Points lookup SHOULD be under 50ms.

**NFR-2.2**: History query SHOULD be paginated (limit 50 per page).

### NFR-3: Integrity (MUST)

**NFR-3.1**: Points CANNOT be edited or deleted by users.

**NFR-3.2**: Admin can adjust points with audit log.

---

## Interface Requirements

### Database Schema

```typescript
// Drizzle Schema
export const heroPointHistory = pgTable('hero_point_history', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  points: integer('points').notNull(),
  reason: text('reason').notNull(), // 'early_completion' | 'streak_bonus' | 'first_completion'
  countdownId: text('countdown_id').references(() => countdowns.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('hero_points_user_id_idx').on(table.userId),
  createdAtIdx: index('hero_points_created_at_idx').on(table.createdAt),
}));
```

### Service Interface

```typescript
interface HeroPointsService {
  /**
   * Award points for countdown completion
   * Returns total points awarded (base + bonuses)
   */
  awardCompletion(userId: string, completedEarly: boolean, countdownId: string): Promise<number>;

  /**
   * Get user's current total
   */
  getTotal(userId: string): Promise<number>;

  /**
   * Get user's point history
   */
  getHistory(userId: string, options: { limit: number, offset: number }): Promise<PointHistory[]>;

  /**
   * Get streak information
   */
  getStreakInfo(userId: string): Promise<StreakInfo>;
}

interface PointHistory {
  id: string;
  points: number;
  reason: string;
  countdownTitle?: string;
  createdAt: Date;
}

interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  nextBonusAt: number;
  totalOnTime: number;
  totalLate: number;
}
```

### tRPC Router

```typescript
// heroPoints router
heroPoints.total
  Input: {}
  Output: { total: number }

heroPoints.history
  Input: { limit?: number, offset?: number }
  Output: { history: PointHistory[], hasMore: boolean }

heroPoints.streak
  Input: {}
  Output: StreakInfo
```

---

## Design Constraints

### DC-1: No Punishment

- Late completions give 0 points, never negative
- Users cannot lose points they've earned
- Encouragement-focused, not penalty-focused

### DC-2: Simplicity

- Integer points only (no 0.5, etc.)
- Clear, predictable award amounts
- Easy to understand at a glance

### DC-3: Privacy

- Points are personal, not shared by default
- Leaderboard is opt-in
- History only visible to user

---

## Acceptance Criteria

### AC-1: Early Completion Award

**GIVEN** I complete countdown "Project Launch" before the deadline (T < 0)
**WHEN** completion is confirmed
**THEN** I should receive +1 Hero Point
**AND** history entry should show "early_completion"
**AND** total should increase by 1
**AND** notification should show "+1 Hero Point"

### AC-2: Late Completion No Award

**GIVEN** I complete countdown "Late Task" after deadline (T > 0)
**WHEN** completion is confirmed
**THEN** I should receive 0 Hero Points
**AND** no history entry for points (or entry with 0)
**AND** total should remain unchanged
**AND** notification should show "Completed (0 Hero Points)"

### AC-3: Streak Bonus

**GIVEN** I have completed 2 countdowns on time in a row (streak = 2)
**WHEN** I complete a 3rd countdown on time
**THEN** I should receive +1 (early completion) +2 (streak bonus) = +3 total
**AND** history should show two entries: "early_completion" and "streak_bonus"
**AND** notification should highlight "Streak Bonus! +2"

### AC-4: Streak Reset

**GIVEN** I have a streak of 5 on-time completions
**WHEN** I complete a countdown late
**THEN** my streak should reset to 0
**AND** I receive 0 points
**AND** streak info should show currentStreak: 0

### AC-5: First Completion Bonus

**GIVEN** I am a new user who has never completed a countdown
**WHEN** I complete my first countdown (even if late)
**THEN** I should receive +1 Hero Point (first completion bonus)
**AND** history should show "first_completion"
**AND** future completions should NOT receive first completion bonus

---

## Out of Scope

- Spending Hero Points (no redemption system)
- Trading/gifting points
- Point decay/expiration
- Achievements/badges (Phase 2)
- Public leaderboards (Phase 2 opt-in)

---

## Future Considerations

### Phase 2 Expansion Ideas

- Achievements (100 points, 500 points, etc.)
- Weekly challenges
- Team/collaborative points
- Point milestones unlock premium features
- Seasonal competitions

---

## References

- [Gamification Design](https://www.interaction-design.org/literature/article/gamification-in-ux-design)
- [Streak Mechanics](https://www.nirandfar.com/how-to-design-habit-forming-products/)
