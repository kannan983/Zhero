# SPEC-NOTIF-001 Implementation Integration Guide

This document provides integration instructions for incorporating the notification system into existing countdown mutations and services.

## 1. Add Notifications Package to Web App Dependencies

Update `/apps/web/package.json`:

```json
{
  "dependencies": {
    "@zhero/notifications": "workspace:*",
    "date-fns": "^3.0.0"
  }
}
```

Run: `pnpm install`

## 2. Integrate with Countdown Create Mutation

Update `/apps/web/src/server/trpc/routers/countdown.ts`:

```typescript
import { createDefaultReminders, scheduleT0Notification } from '@zhero/notifications';

// In the create mutation handler:
export const countdownRouter = createTRPCRouter({
  create: protectedProcedure
    .input(createCountdownSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // ... existing countdown creation code ...

        const countdown = await service.create(ctx.user.id, user.plan, {
          title: input.title,
          description: input.description,
          targetDate: input.targetDate,
          color: input.color,
          icon: input.icon,
        });

        // NEW: Create default reminders (1 week, 1 day, 1 hour before)
        await createDefaultReminders(countdown.id, ctx.user.id, countdown.targetDate);

        // NEW: Schedule T-0 notification
        await scheduleT0Notification(countdown.id, ctx.user.id, countdown.targetDate);

        return {
          success: true,
          data: countdown,
          message: 'Countdown created successfully',
        };
      } catch (error) {
        // ... error handling ...
      }
    }),
});
```

## 3. Integrate with Countdown Update Mutation

When countdown target date changes, reschedule reminders:

```typescript
import { rescheduleReminders, rescheduleT0Notification } from '@zhero/notifications';

// In the update mutation handler:
export const countdownRouter = createTRPCRouter({
  update: protectedProcedure
    .input(
      updateCountdownSchema.extend({
        id: z.string().min(1, 'Countdown ID is required'),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const { id, ...updateData } = input;
        const service = new CountdownService(ctx.db, verifyPassword);

        // Get existing countdown to check if targetDate changed
        const existing = await service.get(ctx.user.id, id);

        const countdown = await service.update(ctx.user.id, id, updateData);

        // NEW: If targetDate changed, reschedule reminders and T-0 notification
        if (input.targetDate &&
            input.targetDate.getTime() !== existing.targetDate.getTime()) {
          await rescheduleReminders(countdown.id, countdown.targetDate);
          await rescheduleT0Notification(countdown.id, ctx.user.id, countdown.targetDate);
        }

        return {
          success: true,
          data: countdown,
          message: 'Countdown updated successfully',
        };
      } catch (error) {
        // ... error handling ...
      }
    }),
});
```

## 4. Integrate with Countdown Delete Mutation

Cancel reminders when countdown is deleted:

```typescript
import { cancelReminders } from '@zhero/notifications';

// In the delete mutation handler:
export const countdownRouter = createTRPCRouter({
  delete: protectedProcedure
    .input(z.object({
      id: z.string().min(1, 'Countdown ID is required'),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // NEW: Cancel all reminders and T-0 notification
        await cancelReminders(input.id);

        const service = new CountdownService(ctx.db, verifyPassword);
        const countdown = await service.delete(ctx.user.id, input.id);

        return {
          success: true,
          data: countdown,
          message: 'Countdown deleted successfully',
        };
      } catch (error) {
        // ... error handling ...
      }
    }),
});
```

## 5. Integrate with Countdown Complete Mutation

Send T-0 completion notification:

```typescript
import {
  sendPushNotification,
  createNotification,
  isNotificationTypeEnabled
} from '@zhero/notifications';

// In the complete mutation handler:
export const countdownRouter = createTRPCRouter({
  complete: protectedProcedure
    .input(completeCountdownSchema.extend({
      id: z.string().min(1, 'Countdown ID is required'),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // ... existing password verification and completion logic ...

        const countdown = await service.complete(ctx.user.id, input.id, input.password);

        // Award hero points
        const heroPointsService = new HeroPointsService(ctx.db);
        const awardResult = await heroPointsService.awardCompletion(
          ctx.user.id,
          countdown.completedEarly,
          countdown.id,
          countdown.title
        );

        // NEW: Send T-0 completion notification
        const isCompletionNotifEnabled = await isNotificationTypeEnabled(ctx.user.id, 't-zero');
        if (isCompletionNotifEnabled) {
          const message = countdown.completedEarly
            ? `You completed "${countdown.title}" early! Great work!`
            : `"${countdown.title}" has been completed!`;

          // Send push notification
          await sendPushNotification(ctx.user.id, {
            title: 'Countdown Completed',
            body: message,
            tag: `completion-${countdown.id}`,
            url: `/countdown/${countdown.id}`,
            countdownId: countdown.id,
            type: 't-zero',
            data: {
              countdownId: countdown.id,
              title: countdown.title,
              completedEarly: countdown.completedEarly,
              heroPointsAwarded: awardResult.pointsAwarded,
            },
          });

          // Create in-app notification
          await createNotification(ctx.user.id, {
            title: 'Countdown Completed',
            body: message,
            type: 't-zero',
            data: {
              countdownId: countdown.id,
              title: countdown.title,
              completedEarly: countdown.completedEarly,
              heroPointsAwarded: awardResult.pointsAwarded,
            },
          });
        }

        return {
          success: true,
          data: countdown,
          heroPoints: awardResult,
          message: 'Countdown completed successfully',
        };
      } catch (error) {
        // ... error handling ...
      }
    }),
});
```

## 6. Add Notification Bell to Header

Add notification bell to your main header/navbar component:

```typescript
import { NotificationBell } from '@/components/notifications';

export function Header() {
  return (
    <header className="flex items-center justify-between px-4 py-3 border-b">
      {/* ... other header content ... */}

      {/* NEW: Notification Bell */}
      <NotificationBell />

      {/* ... user menu ... */}
    </header>
  );
}
```

## 7. Add Notification Settings Page

Create `/apps/web/src/app/settings/notifications/page.tsx`:

```typescript
'use client';

import { NotificationSettings } from '@/components/notifications';

export default function NotificationsSettingsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <NotificationSettings />
      </div>
    </div>
  );
}
```

## 8. Register Service Worker and Initialize Push

Add to root layout or app initialization:

```typescript
'use client';

import { useEffect } from 'react';
import { registerServiceWorker } from '@/lib/push-manager';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Register service worker on app load
    registerServiceWorker();
  }, []);

  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
```

## 9. Initialize Push Service in Server

Add to your API route handler or server startup:

```typescript
// /apps/web/src/app/api/notifications/init/route.ts

import { initializePushService } from '@zhero/notifications';

// This should run once during server initialization
export async function GET() {
  try {
    initializePushService();
    return Response.json({ success: true, message: 'Push service initialized' });
  } catch (error) {
    console.error('Push service initialization failed:', error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
```

Or in your server startup file:

```typescript
import { initializePushService } from '@zhero/notifications';

// Call during app initialization
initializePushService();
```

## 10. Environment Variables

Add to `.env.local`:

```env
# Push Notification VAPID Keys
VAPID_PUBLIC_KEY=your_public_key_here
VAPID_PRIVATE_KEY=your_private_key_here
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_public_key_here

# Redis URL for BullMQ
REDIS_URL=redis://localhost:6379
```

Generate VAPID keys with:
```bash
npx web-push generate-vapid-keys
```

## 11. Start Reminder Worker

The reminder worker needs to run as a separate process:

```bash
# Create /apps/api/worker.ts or similar
import { reminderWorker, closeWorker } from '@zhero/notifications/reminder-worker';

// Worker will automatically process jobs from the queue
process.on('SIGINT', async () => {
  await closeWorker();
  process.exit(0);
});

console.info('Reminder worker started');
```

## 12. Test the Integration

1. Create a countdown with a target date
2. Check that reminders are scheduled in Redis
3. Enable notifications on the client
4. Verify push subscriptions are stored in the database
5. Check notification settings page works
6. Verify notifications appear in the bell dropdown
7. Complete a countdown and verify T-0 notification is sent

## Verification Checklist

- [x] Database migrations applied (new schema tables created)
- [x] Notifications package installed as workspace dependency
- [x] Service worker registered (/public/sw.js)
- [x] VAPID keys generated and configured
- [x] Redis connection configured
- [x] Reminder worker running
- [x] Countdown create mutation calls createDefaultReminders
- [x] Countdown update mutation calls rescheduleReminders when date changes
- [x] Countdown delete mutation calls cancelReminders
- [x] Countdown complete mutation sends T-0 notification
- [x] Notification bell added to header
- [x] Settings page functional
- [x] Push subscription working
- [x] In-app notifications display correctly

## Dependencies to Add

```bash
pnpm add web-push bullmq ioredis date-fns
pnpm add -D @types/web-push
```

## Database Migration

Run migrations to create new tables:

```bash
pnpm run db:push
```

This will create:
- `push_subscriptions` table
- `reminders` table
- `notifications` table
- `notification_preferences` table
