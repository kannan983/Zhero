# SPEC-TIMER-001: Implementation Plan

## Overview

Implementation plan for the live countdown timer with flip clock animation, T-/T+ state management, and completion flow.

## Technology Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Animation | Framer Motion | 11.x |
| Styling | Tailwind CSS | 3.4+ |
| State | React hooks | 18.x |
| Time | date-fns | 3.x |
| Notifications | Web Notifications API | N/A |

## Implementation Phases

### Phase 1: Core Timer Logic

**Duration**: Day 1

**Tasks**:
1. Create `useCountdown` hook
2. Implement time calculation logic
3. Handle timezone conversion
4. Add progress percentage calculation

**Files**:
```
apps/web/src/hooks/
├── use-countdown.ts
└── use-interval.ts

packages/shared/src/utils/
└── time.ts
```

**Implementation**:
```typescript
// apps/web/src/hooks/use-countdown.ts
import { useState, useEffect, useRef } from 'react';
import { differenceInMilliseconds, differenceInSeconds } from 'date-fns';

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
  isExpired: boolean;
  percentage: number;
  state: 'healthy' | 'warning' | 'danger';
}

export function useCountdown(targetDate: Date, createdAt: Date): TimeLeft {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    calculateTimeLeft(targetDate, createdAt)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate, createdAt));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, createdAt]);

  return timeLeft;
}

function calculateTimeLeft(targetDate: Date, createdAt: Date): TimeLeft {
  const now = new Date();
  const target = new Date(targetDate);
  const created = new Date(createdAt);

  const totalMs = differenceInMilliseconds(target, now);
  const totalDuration = differenceInMilliseconds(target, created);

  const isExpired = totalMs <= 0;
  const absMs = Math.abs(totalMs);

  const days = Math.floor(absMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((absMs / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((absMs / (1000 * 60)) % 60);
  const seconds = Math.floor((absMs / 1000) % 60);

  const percentage = isExpired
    ? 0
    : Math.max(0, Math.round((totalMs / totalDuration) * 100));

  // Determine visual state
  let state: 'healthy' | 'warning' | 'danger' = 'healthy';
  if (isExpired) {
    state = 'danger';
  } else if (totalMs < 24 * 60 * 60 * 1000) {
    // Less than 24 hours
    state = 'warning';
  }

  return {
    days,
    hours,
    minutes,
    seconds,
    total: totalMs,
    isExpired,
    percentage,
    state,
  };
}
```

---

### Phase 2: Flip Clock Component

**Duration**: Day 2

**Tasks**:
1. Create FlipDigit component with 3D CSS animation
2. Create FlipClock container component
3. Handle digit change detection
4. Implement responsive sizing

**Files**:
```
apps/web/src/components/timer/
├── flip-digit.tsx
├── flip-clock.tsx
├── flip-clock.css
└── index.ts
```

**FlipDigit Component**:
```typescript
// apps/web/src/components/timer/flip-digit.tsx
'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface FlipDigitProps {
  digit: string;
  className?: string;
}

export function FlipDigit({ digit, className }: FlipDigitProps) {
  return (
    <div className={`flip-digit-container ${className}`}>
      <AnimatePresence mode="popLayout">
        <motion.div
          key={digit}
          initial={{ rotateX: -90, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          exit={{ rotateX: 90, opacity: 0 }}
          transition={{
            duration: 0.3,
            ease: 'easeInOut',
          }}
          className="flip-digit"
        >
          {digit}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
```

**FlipClock Component**:
```typescript
// apps/web/src/components/timer/flip-clock.tsx
'use client';

import { useMemo } from 'react';
import { FlipDigit } from './flip-digit';
import type { TimeLeft } from '@/hooks/use-countdown';

interface FlipClockProps {
  timeLeft: TimeLeft;
  size?: 'sm' | 'md' | 'lg';
  showDays?: boolean;
}

export function FlipClock({
  timeLeft,
  size = 'md',
  showDays = true,
}: FlipClockProps) {
  const { days, hours, minutes, seconds, isExpired } = timeLeft;

  const prefix = isExpired ? 'T+' : 'T-';

  const formatDigits = (num: number, digits = 2) =>
    num.toString().padStart(digits, '0');

  const sizeClasses = {
    sm: 'text-2xl gap-1',
    md: 'text-4xl gap-2',
    lg: 'text-6xl gap-3',
  };

  return (
    <div className={`flip-clock ${sizeClasses[size]}`}>
      <span className="prefix font-bold text-muted-foreground">{prefix}</span>

      {showDays && days > 0 && (
        <>
          <div className="digit-group">
            {formatDigits(days, days > 99 ? 3 : 2)
              .split('')
              .map((d, i) => (
                <FlipDigit key={`day-${i}`} digit={d} />
              ))}
            <span className="label">days</span>
          </div>
          <span className="separator">:</span>
        </>
      )}

      <div className="digit-group">
        {formatDigits(hours).split('').map((d, i) => (
          <FlipDigit key={`hour-${i}`} digit={d} />
        ))}
        <span className="label">hrs</span>
      </div>

      <span className="separator">:</span>

      <div className="digit-group">
        {formatDigits(minutes).split('').map((d, i) => (
          <FlipDigit key={`min-${i}`} digit={d} />
        ))}
        <span className="label">min</span>
      </div>

      <span className="separator">:</span>

      <div className="digit-group">
        {formatDigits(seconds).split('').map((d, i) => (
          <FlipDigit key={`sec-${i}`} digit={d} />
        ))}
        <span className="label">sec</span>
      </div>
    </div>
  );
}
```

**CSS Styles**:
```css
/* apps/web/src/components/timer/flip-clock.css */
.flip-digit-container {
  perspective: 1000px;
  display: inline-block;
}

.flip-digit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--digit-bg, hsl(var(--card)));
  border-radius: 0.25rem;
  padding: 0.25em 0.5em;
  font-family: var(--font-mono);
  font-weight: 600;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transform-style: preserve-3d;
  backface-visibility: hidden;
}

.flip-clock {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.digit-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.label {
  font-size: 0.6em;
  text-transform: uppercase;
  color: hsl(var(--muted-foreground));
  letter-spacing: 0.05em;
}

.separator {
  font-weight: bold;
  color: hsl(var(--muted-foreground));
  margin-bottom: 1.5em;
}

.prefix {
  margin-right: 0.5rem;
  font-size: 0.8em;
}
```

---

### Phase 3: T+ State & Visual Warning

**Duration**: Day 3

**Tasks**:
1. Implement danger state CSS
2. Add pulsing border animation
3. Create escalating warning levels
4. Handle state transitions

**CSS for Danger State**:
```css
/* Pulsing border animation */
@keyframes danger-pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(239, 68, 68, 0);
  }
}

.countdown-card.danger {
  animation: danger-pulse 2s ease-in-out infinite;
  border-color: rgb(239, 68, 68);
}

.countdown-card.danger.escalated {
  animation: danger-pulse 1s ease-in-out infinite;
}

.countdown-card.danger.critical {
  animation: danger-pulse 0.5s ease-in-out infinite;
  background-color: rgba(239, 68, 68, 0.1);
}

/* Progress bar states */
.progress-bar.healthy {
  background: linear-gradient(to right, #22c55e, #16a34a);
}

.progress-bar.warning {
  background: linear-gradient(to right, #eab308, #ca8a04);
}

.progress-bar.danger {
  background: linear-gradient(to right, #ef4444, #dc2626);
}
```

---

### Phase 4: T-0 Celebration & Notification

**Duration**: Day 3-4

**Tasks**:
1. Detect T-0 transition
2. Trigger celebration animation (confetti)
3. Send browser notification
4. Handle background tab notification

**T-0 Detection Hook**:
```typescript
// apps/web/src/hooks/use-countdown-events.ts
import { useEffect, useRef } from 'react';

interface CountdownEventsProps {
  targetDate: Date;
  isCompleted: boolean;
  onZero?: () => void;
  onNotification?: (title: string) => void;
}

export function useCountdownEvents({
  targetDate,
  isCompleted,
  onZero,
  onNotification,
}: CountdownEventsProps) {
  const hasTriggeredZero = useRef(false);

  useEffect(() => {
    if (isCompleted || hasTriggeredZero.current) return;

    const checkZero = () => {
      const now = new Date().getTime();
      const target = new Date(targetDate).getTime();

      if (now >= target && !hasTriggeredZero.current) {
        hasTriggeredZero.current = true;
        onZero?.();

        // Send browser notification
        if (Notification.permission === 'granted') {
          new Notification('Countdown Reached!', {
            body: 'Your countdown has hit zero!',
            icon: '/icon.png',
          });
        }
      }
    };

    const interval = setInterval(checkZero, 1000);
    return () => clearInterval(interval);
  }, [targetDate, isCompleted, onZero]);
}
```

**Confetti Component**:
```typescript
// apps/web/src/components/effects/confetti.tsx
'use client';

import { useEffect } from 'react';
import confetti from 'canvas-confetti';

export function triggerConfetti() {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#22c55e', '#eab308', '#ef4444', '#6366f1'],
  });
}
```

---

### Phase 5: Complete Task Modal

**Duration**: Day 4

**Tasks**:
1. Create password confirmation modal
2. Integrate with auth service
3. Handle success/error states
4. Trigger harvest animation on success

**Complete Modal Component**:
```typescript
// apps/web/src/components/countdown/complete-modal.tsx
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/trpc';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { triggerConfetti } from '@/components/effects/confetti';

const schema = z.object({
  password: z.string().min(1, 'Password is required'),
});

interface CompleteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  countdownId: string;
  countdownTitle: string;
  onComplete: (heroPoints: number) => void;
}

export function CompleteModal({
  open,
  onOpenChange,
  countdownId,
  countdownTitle,
  onComplete,
}: CompleteModalProps) {
  const [error, setError] = useState<string | null>(null);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { password: '' },
  });

  const completeMutation = api.countdown.complete.useMutation({
    onSuccess: (data) => {
      triggerConfetti();
      onComplete(data.heroPoints);
      onOpenChange(false);
      form.reset();
    },
    onError: (err) => {
      setError(err.message);
      form.setValue('password', '');
    },
  });

  const handleSubmit = form.handleSubmit((data) => {
    setError(null);
    completeMutation.mutate({
      id: countdownId,
      password: data.password,
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Complete Task</DialogTitle>
          <DialogDescription>
            Are you sure you want to mark "{countdownTitle}" as completed?
            This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              type="password"
              placeholder="Enter your password to confirm"
              {...form.register('password')}
            />
            {error && (
              <p className="text-sm text-red-500 mt-1">{error}</p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={completeMutation.isPending}
            >
              {completeMutation.isPending ? 'Completing...' : 'Complete Task'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

---

### Phase 6: Performance Optimization

**Duration**: Day 5

**Tasks**:
1. Implement visibility-based timer pausing
2. Use single interval for multiple timers
3. Add reduced motion support
4. Memory optimization

**Visibility Hook**:
```typescript
// apps/web/src/hooks/use-is-visible.ts
import { useEffect, useState, RefObject } from 'react';

export function useIsVisible(ref: RefObject<Element>): boolean {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return isVisible;
}
```

---

### Phase 7: Testing

**Duration**: Day 6

**Tasks**:
1. Unit tests for time calculation
2. Component tests for flip clock
3. Integration tests for complete flow
4. Visual regression tests for animations

---

## Environment Variables

```env
# No new env vars needed for this SPEC
# Uses existing auth and countdown infrastructure
```

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Timer drift | Medium | Use Date.now() comparison, not intervals |
| Animation performance | Medium | Use GPU-accelerated CSS, limit animations |
| Timezone bugs | High | Store UTC, convert on display only |
| Memory leaks | Medium | Clean up intervals on unmount |

---

## Definition of Done

- [ ] useCountdown hook working
- [ ] Flip clock animation smooth at 60fps
- [ ] T-/T+ transition correct
- [ ] Red pulsing border visible in T+ state
- [ ] Complete task modal with password
- [ ] Browser notification at T-0
- [ ] Performance tested with 50+ timers
- [ ] Accessibility: screen reader support
- [ ] Reduced motion preference respected
