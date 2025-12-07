# SPEC-NOTIF-001: Implementation Plan

## Overview

Implementation plan for the notification system including browser push notifications, in-app notification inbox, and reminder scheduling.

## Technology Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Push Server | web-push | 3.x |
| Job Queue | BullMQ | 5.x |
| Service Worker | Workbox | 7.x |
| Real-time | Socket.io | 4.x |
| ORM | Drizzle | 0.33+ |

## Implementation Phases

### Phase 1: Database Schema

**Duration**: Day 1

**Tasks**:
1. Create push_subscriptions table
2. Create reminders table
3. Create notifications table
4. Create notification_preferences table

**Schema** (already defined in spec.md)

---

### Phase 2: Service Worker Setup

**Duration**: Day 1-2

**Tasks**:
1. Create service worker for push handling
2. Set up Workbox for PWA capabilities
3. Implement notification click handling
4. Register service worker in app

**Files**:
```
apps/web/public/
├── sw.js
└── manifest.json

apps/web/src/lib/
├── service-worker.ts
└── push-manager.ts
```

**Service Worker**:
```typescript
// apps/web/public/sw.js
/// <reference lib="webworker" />

// Push event handler
self.addEventListener('push', (event) => {
  if (!event.data) return;

  const data = event.data.json();

  const options = {
    body: data.body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    tag: data.tag,
    data: {
      url: data.url || '/',
      countdownId: data.countdownId,
      type: data.type,
    },
    vibrate: [100, 50, 100],
    actions: [
      { action: 'view', title: 'View' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const urlToOpen = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Focus existing window if open
        for (const client of clientList) {
          if (client.url === urlToOpen && 'focus' in client) {
            return client.focus();
          }
        }
        // Open new window
        return clients.openWindow(urlToOpen);
      })
  );
});
```

**Push Manager**:
```typescript
// apps/web/src/lib/push-manager.ts
'use client';

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!;

export async function subscribeToPush(): Promise<PushSubscription | null> {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    console.log('Push notifications not supported');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.ready;

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });

    return subscription;
  } catch (error) {
    console.error('Failed to subscribe to push:', error);
    return null;
  }
}

export async function unsubscribeFromPush(): Promise<boolean> {
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();

    if (subscription) {
      await subscription.unsubscribe();
    }
    return true;
  } catch (error) {
    console.error('Failed to unsubscribe:', error);
    return false;
  }
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const rawData = atob(base64);
  return Uint8Array.from(rawData, (char) => char.charCodeAt(0));
}
```

---

### Phase 3: Push Notification Service

**Duration**: Day 2-3

**Tasks**:
1. Set up web-push with VAPID keys
2. Create notification sending service
3. Implement subscription management
4. Add retry logic for failed sends

**Files**:
```
packages/notifications/src/
├── push-service.ts
├── notification-service.ts
├── types.ts
└── index.ts
```

**Push Service**:
```typescript
// packages/notifications/src/push-service.ts
import webpush from 'web-push';
import { db } from '@zhero/database';
import { pushSubscriptions } from '@zhero/database/schema';
import { eq } from 'drizzle-orm';

// Initialize VAPID
webpush.setVapidDetails(
  'mailto:support@zhero.app',
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
);

interface PushPayload {
  title: string;
  body: string;
  tag: string;
  url?: string;
  countdownId?: string;
  type: 'reminder' | 't-zero' | 'hero-points' | 'system';
}

export async function sendPushNotification(
  userId: string,
  payload: PushPayload
): Promise<void> {
  // Get all subscriptions for user
  const subscriptions = await db
    .select()
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));

  const failedSubscriptions: string[] = [];

  for (const sub of subscriptions) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth,
          },
        },
        JSON.stringify(payload)
      );
    } catch (error: any) {
      if (error.statusCode === 410 || error.statusCode === 404) {
        // Subscription expired or invalid, mark for removal
        failedSubscriptions.push(sub.id);
      } else {
        console.error('Push failed:', error);
      }
    }
  }

  // Clean up invalid subscriptions
  if (failedSubscriptions.length > 0) {
    await db
      .delete(pushSubscriptions)
      .where(inArray(pushSubscriptions.id, failedSubscriptions));
  }
}
```

---

### Phase 4: Reminder Scheduler

**Duration**: Day 3-4

**Tasks**:
1. Set up BullMQ queue
2. Create reminder creation on countdown create
3. Implement reminder worker
4. Handle reminder cancellation/rescheduling

**Files**:
```
packages/notifications/src/
├── queue/
│   ├── reminder-queue.ts
│   └── reminder-worker.ts
├── scheduler.ts
└── index.ts
```

**Reminder Queue**:
```typescript
// packages/notifications/src/queue/reminder-queue.ts
import { Queue, Worker, Job } from 'bullmq';
import { Redis } from 'ioredis';

const connection = new Redis(process.env.REDIS_URL!);

export const reminderQueue = new Queue('reminders', { connection });

interface ReminderJob {
  reminderId: string;
  userId: string;
  countdownId: string;
  countdownTitle: string;
  type: 'hour' | 'day' | 'week' | 'custom';
}

export async function scheduleReminder(
  reminder: ReminderJob,
  sendAt: Date
): Promise<void> {
  const delay = sendAt.getTime() - Date.now();

  if (delay <= 0) {
    console.log('Reminder time has passed, skipping');
    return;
  }

  await reminderQueue.add('send-reminder', reminder, {
    delay,
    jobId: `reminder-${reminder.reminderId}`,
    removeOnComplete: true,
    removeOnFail: false,
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 60000, // 1 minute initial delay
    },
  });
}

export async function cancelReminder(reminderId: string): Promise<void> {
  const job = await reminderQueue.getJob(`reminder-${reminderId}`);
  if (job) {
    await job.remove();
  }
}
```

**Reminder Worker**:
```typescript
// packages/notifications/src/queue/reminder-worker.ts
import { Worker, Job } from 'bullmq';
import { db } from '@zhero/database';
import { reminders, countdowns, notificationPreferences } from '@zhero/database/schema';
import { eq, and } from 'drizzle-orm';
import { sendPushNotification } from '../push-service';
import { createInAppNotification } from '../notification-service';

const worker = new Worker('reminders', async (job: Job) => {
  const { reminderId, userId, countdownId, countdownTitle, type } = job.data;

  // Check if reminder is still valid
  const [reminder] = await db
    .select()
    .from(reminders)
    .where(and(
      eq(reminders.id, reminderId),
      eq(reminders.isCancelled, false),
      eq(reminders.isSent, false)
    ));

  if (!reminder) {
    console.log('Reminder cancelled or already sent');
    return;
  }

  // Check if countdown still exists and is not completed
  const [countdown] = await db
    .select()
    .from(countdowns)
    .where(and(
      eq(countdowns.id, countdownId),
      eq(countdowns.isCompleted, false)
    ));

  if (!countdown) {
    console.log('Countdown completed or deleted');
    return;
  }

  // Check user preferences
  const [prefs] = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, userId));

  if (prefs?.reminderNotifications !== false) {
    // Calculate time remaining
    const timeLeft = formatTimeRemaining(countdown.targetDate);

    // Send push notification
    await sendPushNotification(userId, {
      title: 'Countdown Reminder',
      body: `${countdownTitle} - ${timeLeft}`,
      tag: `reminder-${reminderId}`,
      url: `/countdown/${countdownId}`,
      countdownId,
      type: 'reminder',
    });

    // Create in-app notification
    await createInAppNotification(userId, {
      title: 'Countdown Reminder',
      body: `${countdownTitle} - ${timeLeft}`,
      type: 'reminder',
      data: { countdownId },
    });
  }

  // Mark reminder as sent
  await db
    .update(reminders)
    .set({ isSent: true, sentAt: new Date() })
    .where(eq(reminders.id, reminderId));
}, {
  connection: new Redis(process.env.REDIS_URL!),
});

function formatTimeRemaining(targetDate: Date): string {
  const diff = targetDate.getTime() - Date.now();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} remaining`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} remaining`;
  return 'Due soon!';
}
```

---

### Phase 5: In-App Notification UI

**Duration**: Day 4-5

**Tasks**:
1. Create notification bell component
2. Create notification dropdown/panel
3. Implement mark as read functionality
4. Add real-time updates via socket

**Files**:
```
apps/web/src/components/notifications/
├── notification-bell.tsx
├── notification-panel.tsx
├── notification-item.tsx
├── notification-settings.tsx
└── index.ts
```

**Notification Bell**:
```typescript
// apps/web/src/components/notifications/notification-bell.tsx
'use client';

import { useState } from 'react';
import { Bell } from 'lucide-react';
import { api } from '@/lib/trpc';
import { NotificationPanel } from './notification-panel';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { data } = api.notifications.list.useQuery(
    { limit: 10, unreadOnly: false },
    { refetchInterval: 30000 } // Poll every 30s
  );

  const unreadCount = data?.unreadCount ?? 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="relative p-2 rounded-full hover:bg-muted">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <NotificationPanel
          notifications={data?.notifications ?? []}
          onClose={() => setOpen(false)}
        />
      </PopoverContent>
    </Popover>
  );
}
```

---

### Phase 6: tRPC Routes & Integration

**Duration**: Day 5

**Tasks**:
1. Create notifications tRPC router
2. Integrate with countdown creation (auto-create reminders)
3. Integrate with T-0 events
4. Add preference management

---

### Phase 7: Testing

**Duration**: Day 6

**Tasks**:
1. Unit tests for reminder scheduling
2. Integration tests for push delivery
3. E2E tests for notification flow
4. Test service worker behavior

---

## Environment Variables

```env
# VAPID Keys (generate with web-push generate-vapid-keys)
VAPID_PUBLIC_KEY=your-public-key
VAPID_PRIVATE_KEY=your-private-key
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your-public-key

# Redis (already from other SPECs)
REDIS_URL=redis://localhost:6379
```

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Push delivery failure | Medium | Retry logic, fallback to in-app |
| Service worker not supported | Low | Graceful degradation |
| Job queue crash | High | Persistent jobs, monitoring |
| Notification spam | Medium | Rate limiting, user controls |

---

## Definition of Done

- [ ] Service worker registered
- [ ] Push subscription working
- [ ] Reminders auto-created on countdown create
- [ ] Reminder worker processing
- [ ] T-0 notifications sent
- [ ] In-app inbox working
- [ ] Preferences configurable
- [ ] Unit tests passing
- [ ] E2E tests passing
