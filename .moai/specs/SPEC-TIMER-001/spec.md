# SPEC-TIMER-001: Live Timer Display & Completion Flow

---
id: SPEC-TIMER-001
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

This specification defines the live countdown timer display, the T-/T+ state management, and the digital flip clock animation for Zhero. The timer is the core visual element that users interact with constantly.

## Context

The countdown timer in Zhero is unique because:
- All countdown calculations happen CLIENT-SIDE (no server load)
- Server only stores target timestamp
- Timer displays in digital flip clock style
- T- (before deadline) transitions to T+ (overdue) with visual changes
- Red pulsing border indicates overdue state

## Dependencies

- **SPEC-COUNTDOWN-001**: Provides countdown data (targetDate, createdAt, etc.)
- **SPEC-GARDEN-001**: Plant state reflects timer state
- **SPEC-HERO-001**: Completion triggers Hero Point award

---

## Functional Requirements

### FR-1: Time Calculation (MUST)

**FR-1.1**: The system SHALL calculate remaining time client-side using:
```
timeRemaining = targetDate - currentTime
```

**FR-1.2**: The system SHALL update the display every 1 second (1000ms interval).

**FR-1.3**: The system SHALL handle timezone differences by:
- Storing targetDate in UTC
- Converting to user's local timezone for display
- Calculating against UTC now()

**FR-1.4**: The system SHALL calculate and display:
- Days (no upper limit)
- Hours (0-23)
- Minutes (0-59)
- Seconds (0-59)

**FR-1.5**: The system SHALL calculate progress percentage:
```
percentage = (timeRemaining / totalDuration) * 100
totalDuration = targetDate - createdAt
```

### FR-2: T- State (Before Deadline) (MUST)

**FR-2.1**: WHILE `currentTime < targetDate`, the system SHALL display:
- Timer prefix: "T-" (T-minus)
- Healthy visual state (green/normal colors)
- Progress bar showing time remaining
- Plant in healthy state (via SPEC-GARDEN-001)

**FR-2.2**: The system SHALL format display as:
```
T- 365 : 04 : 37 : 52
   days  hrs  min  sec
```

**FR-2.3**: WHEN countdown has less than 24 hours remaining, the system SHALL:
- Hide days display
- Show warning indicator (yellow state)
- Intensify animation slightly

### FR-3: T+ State (Overdue) (MUST)

**FR-3.1**: WHEN `currentTime >= targetDate` and countdown is not completed, the system SHALL:
- Switch timer prefix to "T+" (T-plus)
- Start counting UP from 00:00:00:00
- Display red pulsing border animation
- Change progress bar to danger state (red)

**FR-3.2**: The T+ timer SHALL continue indefinitely until:
- User completes the task, OR
- User deletes the countdown

**FR-3.3**: The visual warning SHALL escalate over time:
- T+ 0-1 hour: Subtle red pulsing border
- T+ 1-24 hours: Stronger red pulsing, slightly faster
- T+ 24+ hours: Intense red, additional warning icon

**FR-3.4**: Plant state (via SPEC-GARDEN-001) SHALL reflect T+ state:
- Wilting animation
- Color change to brown/red
- Weather effect: stormy

### FR-4: Digital Flip Clock Animation (MUST)

**FR-4.1**: The system SHALL display time in digital flip clock style:
- Each digit in its own "card"
- Flip animation when digit changes
- CSS 3D transform for realistic flip effect

**FR-4.2**: Animation specifications:
- Flip duration: 300ms
- Easing: ease-in-out
- Direction: top-down flip
- Shadow effect during flip

**FR-4.3**: The system SHALL support both light and dark modes:
- Light mode: Dark digits on light background
- Dark mode (Night Garden): Light digits on dark background

**FR-4.4**: The flip clock SHALL be responsive:
- Desktop: Large digits (readable from distance)
- Tablet: Medium digits
- Mobile: Compact digits (still legible)

### FR-5: Zero Point Transition (MUST)

**FR-5.1**: WHEN countdown reaches exactly 00:00:00:00 (T-0), the system SHALL:
- Trigger celebration animation
- Send browser notification (if enabled)
- Change to T+ state after animation completes
- Begin counting upward

**FR-5.2**: The T-0 celebration SHALL include:
- Confetti effect (brief, 2-3 seconds)
- Sound effect (optional, user-controlled)
- Flash effect on countdown card

**FR-5.3**: IF user has app in background at T-0, THEN:
- Send push notification: "Countdown reached! [title]"
- Mark notification as sent
- Store T-0 timestamp for T+ calculation

### FR-6: Completion Flow (MUST)

**FR-6.1**: WHEN user clicks "Complete Task" button, the system SHALL:
- Open password confirmation modal
- Require user's account password
- Show countdown title for confirmation

**FR-6.2**: Password confirmation modal SHALL display:
```
Complete Task

Are you sure you want to mark "Exam Prep" as completed?

This action cannot be undone.

[Password Input Field]

[Cancel] [Complete Task]
```

**FR-6.3**: WHEN password is verified, the system SHALL:
- Mark countdown as completed (via SPEC-COUNTDOWN-001)
- Calculate Hero Points (via SPEC-HERO-001)
- Trigger harvest animation (plant transforms to fruit)
- Stop the timer
- Show completion celebration

**FR-6.4**: IF password is incorrect, THEN:
- Show error "Invalid password"
- Clear password field
- Allow retry (no lockout for own countdown)

### FR-7: Timer Performance (MUST)

**FR-7.1**: The system SHALL use `requestAnimationFrame` or `setInterval` efficiently:
- Single interval for all visible timers
- Batch updates to reduce re-renders
- Pause timers for non-visible cards (IntersectionObserver)

**FR-7.2**: The system SHALL handle browser tab visibility:
- Continue calculation in background
- Sync immediately when tab becomes visible
- No drift in displayed time

**FR-7.3**: Memory usage SHALL be optimized:
- Clean up intervals on component unmount
- No memory leaks for long-running timers

---

## Non-Functional Requirements

### NFR-1: Accuracy (MUST)

**NFR-1.1**: Timer display SHALL be accurate within 1 second.

**NFR-1.2**: Timer SHALL not drift over extended periods.

**NFR-1.3**: T-0 event SHALL fire within 1 second of actual time.

### NFR-2: Performance (SHOULD)

**NFR-2.1**: Flip animation SHOULD run at 60fps.

**NFR-2.2**: Multiple timers (up to 100) SHOULD not impact page performance.

**NFR-2.3**: CPU usage SHOULD be minimal during idle countdown.

### NFR-3: Accessibility (SHOULD)

**NFR-3.1**: Timer SHOULD have aria-live region for screen readers.

**NFR-3.2**: Animation SHOULD respect `prefers-reduced-motion`.

**NFR-3.3**: Color changes SHOULD not be only indicator (use icons too).

---

## Interface Requirements

### Timer Hook API

```typescript
interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;           // total milliseconds remaining (negative if T+)
  isExpired: boolean;      // true if T+
  percentage: number;      // 0-100, time remaining percentage
  state: 'healthy' | 'warning' | 'danger'; // visual state
}

function useCountdown(targetDate: Date, createdAt: Date): TimeLeft;
```

### Component Props

```typescript
interface CountdownTimerProps {
  targetDate: Date;
  createdAt: Date;
  isCompleted: boolean;
  isPinned: boolean;
  onComplete: () => void;
  onZero?: () => void;    // callback when T-0 reached
  size?: 'sm' | 'md' | 'lg';
  showProgress?: boolean;
}

interface FlipDigitProps {
  digit: string;
  prevDigit: string;
  isFlipping: boolean;
}
```

### CSS Custom Properties

```css
:root {
  --timer-healthy: #22c55e;
  --timer-warning: #eab308;
  --timer-danger: #ef4444;

  --flip-duration: 300ms;
  --flip-easing: ease-in-out;

  --pulse-duration: 2s;
}

/* T+ pulsing border */
@keyframes danger-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
  50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
}
```

---

## Design Constraints

### DC-1: Client-Side Only

- All timer calculation MUST happen client-side
- No API calls for time updates
- Server only provides targetDate and createdAt

### DC-2: Timezone Handling

- All dates stored in UTC
- Display in user's local timezone
- Use `Intl.DateTimeFormat` for formatting

### DC-3: Animation Library

- Use Framer Motion for flip animation
- CSS animations for pulsing border
- No heavy animation libraries

---

## Acceptance Criteria

### AC-1: Basic Timer Display

**GIVEN** a countdown with target date 2 days, 5 hours, 30 minutes, 15 seconds in the future
**WHEN** the timer component renders
**THEN** display shows "T- 02 : 05 : 30 : 15"
**AND** seconds decrement every second
**AND** flip animation plays on each change

### AC-2: T- to T+ Transition

**GIVEN** a countdown with 5 seconds remaining
**WHEN** 5 seconds pass
**THEN** at T-0:
  - Celebration animation plays
  - Timer resets to T+ 00 : 00 : 00 : 00
  - Red pulsing border appears
  - Timer starts counting UP

### AC-3: Overdue Visual Warning

**GIVEN** a countdown in T+ state for 30 minutes
**WHEN** viewing the countdown card
**THEN** red pulsing border animation is visible
**AND** progress bar shows 0% remaining (red)
**AND** T+ label prefix is displayed
**AND** time shows T+ 00 : 00 : 30 : XX

### AC-4: Complete Task Flow

**GIVEN** an active countdown "Project Deadline"
**WHEN** I click "Complete Task"
**THEN** password modal appears with title "Project Deadline"
**WHEN** I enter correct password and confirm
**THEN** countdown is marked complete
**AND** timer stops
**AND** harvest animation plays
**AND** Hero Points are awarded

### AC-5: Tab Visibility Handling

**GIVEN** a countdown timer is running
**WHEN** I switch to another browser tab for 5 minutes
**AND** I return to the Zhero tab
**THEN** timer should show accurate time (no drift)
**AND** visual state should be correct (T- or T+)

---

## Out of Scope

- Audio/sound effects (optional, user setting)
- Haptic feedback on mobile (Phase 2)
- Widget countdown display (Phase 2)
- Lock screen countdown (Phase 2)

---

## References

- [Flip Clock CSS Tutorial](https://css-tricks.com/building-a-countdown-timer-with-react/)
- [Framer Motion Documentation](https://www.framer.com/motion/)
- [IntersectionObserver API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API)
