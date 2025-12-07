# SPEC-COUNTDOWN-001: Countdown CRUD Operations

---
id: SPEC-COUNTDOWN-001
version: 1.0.0
status: draft
created: 2024-12-06
updated: 2024-12-06
author: Alfred SuperAgent
priority: P0
---

## HISTORY

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2024-12-06 | Alfred SuperAgent | Initial specification |

---

## Overview

This specification defines the Create, Read, Update, Delete (CRUD) operations for countdowns in the Zhero application. Countdowns are the core data entity representing user tasks/events with target deadlines.

## Context

Zhero countdowns are more than simple timers - they are "plants" in the user's garden that:
- Grow toward their deadline (visual representation via SPEC-GARDEN-001)
- Can be "harvested" upon completion for Hero Points (SPEC-HERO-001)
- Support a featured/pinned slot for priority display
- Have free tier limits (5 active countdowns)

## Dependencies

- **SPEC-AUTH-001**: User authentication required for all operations
- **SPEC-HERO-001**: Hero Points awarded on completion
- **SPEC-GARDEN-001**: Visual plant state derived from countdown data
- **SPEC-TIMER-001**: Live countdown display uses this data

---

## Functional Requirements

### FR-1: Create Countdown (MUST)

**FR-1.1**: The system SHALL provide a countdown creation form with:
- Title (required, max 100 characters)
- Description (optional, max 500 characters)
- Target date and time (required, must be in future)
- Color (optional, default #6366f1)
- Icon (optional, default based on season)

**FR-1.2**: WHEN user submits valid countdown data, the system SHALL:
- Create countdown record with `isCompleted: false`
- Associate countdown with authenticated user
- Return created countdown with generated ID
- Trigger garden plant creation (via SPEC-GARDEN-001)

**FR-1.3**: IF user is on FREE plan and has 5 active countdowns, THEN the system SHALL:
- Block creation with error "Free plan limit reached"
- Display upgrade prompt to Premium
- NOT allow creation until count is reduced or upgraded

**FR-1.4**: The system SHALL validate target date is in the future (minimum 1 minute from now).

**FR-1.5**: WHERE user provides timezone, the system SHALL store target date in UTC with timezone offset for accurate local display.

### FR-2: Read Countdowns (MUST)

**FR-2.1**: The system SHALL provide endpoint to list user's countdowns with filtering:
- `status`: all | active | completed | archived
- `sort`: targetDate | createdAt | title
- `order`: asc | desc

**FR-2.2**: The system SHALL return countdown data including:
```typescript
{
  id: string;
  title: string;
  description: string | null;
  targetDate: Date;
  createdAt: Date;
  color: string;
  icon: string | null;
  isCompleted: boolean;
  isPinned: boolean;
  completedAt: Date | null;
  completedEarly: boolean;  // for Hero Points calculation
  userId: string;
}
```

**FR-2.3**: The system SHALL support fetching single countdown by ID.

**FR-2.4**: IF user requests countdown belonging to another user, THEN return 404 Not Found (not 403 to prevent enumeration).

**FR-2.5**: The system SHALL return countdown count for free tier limit display.

### FR-3: Update Countdown (MUST)

**FR-3.1**: The system SHALL allow updating:
- Title
- Description
- Target date (if countdown not completed)
- Color
- Icon
- isPinned status

**FR-3.2**: IF countdown is completed, THEN the system SHALL NOT allow updating target date.

**FR-3.3**: WHEN user pins a countdown, the system SHALL:
- Set `isPinned: true` on selected countdown
- Set `isPinned: false` on previously pinned countdown (only one featured)

**FR-3.4**: The system SHALL validate update permissions (only owner can update).

### FR-4: Delete Countdown (MUST)

**FR-4.1**: WHEN user deletes a countdown, the system SHALL:
- For FREE users: Permanently delete the countdown
- For PREMIUM users: Soft delete (mark as archived) for Memory Garden

**FR-4.2**: The system SHALL require confirmation before deletion.

**FR-4.3**: IF countdown has associated Hero Points history, THEN points remain but reference is removed.

**FR-4.4**: Deletion SHALL cascade to associated reminders.

### FR-5: Complete Countdown (MUST)

**FR-5.1**: The system SHALL provide "Complete Task" action requiring password confirmation.

**FR-5.2**: WHEN user confirms completion with valid password, the system SHALL:
- Set `isCompleted: true`
- Set `completedAt: now()`
- Calculate if completed early: `completedAt < targetDate`
- Trigger Hero Points award (via SPEC-HERO-001)
- Trigger harvest animation (via SPEC-GARDEN-001)

**FR-5.3**: IF password confirmation fails, THEN:
- Do not mark as completed
- Log failed attempt
- Return error "Invalid password"

**FR-5.4**: WHILE countdown is in T+ state (overdue), user can still complete but `completedEarly` is false.

### FR-6: Free Tier Limits (MUST)

**FR-6.1**: FREE plan users SHALL be limited to 5 active (non-completed) countdowns.

**FR-6.2**: Completed countdowns DO NOT count toward the limit.

**FR-6.3**: PREMIUM users SHALL have unlimited active countdowns.

**FR-6.4**: The system SHALL expose current count and limit in API responses.

---

## Non-Functional Requirements

### NFR-1: Performance (SHOULD)

**NFR-1.1**: List countdowns SHOULD respond within 200ms (p95) for up to 100 countdowns.

**NFR-1.2**: Create/Update operations SHOULD respond within 300ms (p95).

**NFR-1.3**: Database queries SHOULD use proper indexes on userId and targetDate.

### NFR-2: Data Integrity (MUST)

**NFR-2.1**: All operations MUST be transactional.

**NFR-2.2**: Concurrent updates to same countdown MUST be handled with optimistic locking.

**NFR-2.3**: Soft-deleted countdowns MUST be excluded from active queries.

### NFR-3: Real-time Sync (SHOULD)

**NFR-3.1**: Changes SHOULD propagate to all user's connected clients within 1 second.

**NFR-3.2**: Real-time updates via WebSocket or Server-Sent Events.

---

## Interface Requirements

### API Endpoints (tRPC)

```typescript
// Countdown Router
countdown.list
  Input: { status?: 'all' | 'active' | 'completed', sort?: string, order?: 'asc' | 'desc' }
  Output: { countdowns: Countdown[], count: number, limit: number }

countdown.get
  Input: { id: string }
  Output: Countdown

countdown.create
  Input: { title: string, description?: string, targetDate: Date, color?: string, icon?: string }
  Output: Countdown

countdown.update
  Input: { id: string, title?: string, description?: string, targetDate?: Date, color?: string, icon?: string, isPinned?: boolean }
  Output: Countdown

countdown.delete
  Input: { id: string }
  Output: { success: boolean }

countdown.complete
  Input: { id: string, password: string }
  Output: { countdown: Countdown, heroPoints: number }

countdown.count
  Input: {}
  Output: { active: number, completed: number, limit: number, isPremium: boolean }
```

### Data Model

```typescript
// Drizzle Schema
export const countdowns = pgTable('countdowns', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  title: text('title').notNull(),
  description: text('description'),
  targetDate: timestamp('target_date', { withTimezone: true }).notNull(),

  // Customization
  color: text('color').default('#6366f1').notNull(),
  icon: text('icon'),

  // Status
  isCompleted: boolean('is_completed').default(false).notNull(),
  completedAt: timestamp('completed_at'),
  completedEarly: boolean('completed_early'),
  isPinned: boolean('is_pinned').default(false).notNull(),
  isArchived: boolean('is_archived').default(false).notNull(),

  // Relations
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),

  // Timestamps
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('countdown_user_id_idx').on(table.userId),
  targetDateIdx: index('countdown_target_date_idx').on(table.targetDate),
  statusIdx: index('countdown_status_idx').on(table.userId, table.isCompleted, table.isArchived),
}));
```

---

## Design Constraints

### DC-1: Technology (MUST)

- tRPC for type-safe API
- Drizzle ORM for database operations
- PostgreSQL for data storage
- Zod for input validation

### DC-2: Business Rules (MUST)

- Only one countdown can be pinned at a time per user
- Free tier limit is enforced at creation, not after downgrade
- Completed countdowns cannot have target date modified

---

## Acceptance Criteria

### AC-1: Create Countdown

**GIVEN** an authenticated FREE user with 3 active countdowns
**WHEN** they create a new countdown with title "Project Launch" and target date tomorrow
**THEN** the countdown is created successfully
**AND** they now have 4 active countdowns
**AND** the new countdown appears in their dashboard

### AC-2: Free Tier Limit

**GIVEN** an authenticated FREE user with 5 active countdowns
**WHEN** they attempt to create a new countdown
**THEN** creation is blocked
**AND** error message "Free plan limit reached (5/5 active countdowns)" is shown
**AND** upgrade to Premium option is displayed

### AC-3: Complete Countdown

**GIVEN** an authenticated user with active countdown "Exam Prep"
**AND** countdown target date is tomorrow (T-1 day)
**WHEN** they click "Complete Task"
**AND** enter their correct account password
**THEN** countdown is marked as completed
**AND** `completedEarly` is set to true
**AND** Hero Points are awarded (+1 for early completion)
**AND** harvest animation plays

### AC-4: Pin Countdown

**GIVEN** user has countdown "A" pinned and countdown "B" unpinned
**WHEN** user pins countdown "B"
**THEN** countdown "B" becomes pinned (`isPinned: true`)
**AND** countdown "A" becomes unpinned (`isPinned: false`)
**AND** countdown "B" appears in featured slot

### AC-5: Real-time Sync

**GIVEN** user is logged in on web and mobile simultaneously
**WHEN** user creates a countdown on web
**THEN** countdown appears on mobile within 1 second
**AND** both show same data

---

## Out of Scope

- Recurring countdowns (Phase 2)
- Shared/collaborative countdowns (Phase 2)
- Categories and tags (Phase 2)
- Public sharing (Phase 2)
- Import/export countdowns (Phase 2)

---

## References

- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [tRPC Documentation](https://trpc.io/docs)
