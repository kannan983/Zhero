# SPEC-NOTIF-001: Quick Start Guide

## 5-Minute Setup

### Step 1: Install Dependencies (1 min)
```bash
cd /home/kannan/Projects/Active/Zhero
pnpm install
pnpm add web-push bullmq ioredis date-fns
pnpm add -D @types/web-push
```

### Step 2: Generate VAPID Keys (1 min)
```bash
npx web-push generate-vapid-keys
# Copy the output
```

### Step 3: Configure Environment (1 min)
Create/update `.env.local`:
```env
VAPID_PUBLIC_KEY=paste_public_key_here
VAPID_PRIVATE_KEY=paste_private_key_here
NEXT_PUBLIC_VAPID_PUBLIC_KEY=paste_public_key_here
REDIS_URL=redis://localhost:6379
```

### Step 4: Database Migrations (1 min)
```bash
pnpm run db:push
```

### Step 5: Start Services (1 min)
```bash
# Terminal 1: Start Redis
redis-server

# Terminal 2: Start app
pnpm run dev

# Terminal 3: Start reminder worker
cd packages/notifications
npm run worker  # or: node dist/queue/reminder-worker.js
```

---

## Integration Checklist

### For Countdown Create (in countdown router):
```typescript
import { createDefaultReminders, scheduleT0Notification } from '@zhero/notifications';

// After countdown is created:
await createDefaultReminders(countdown.id, userId, countdown.targetDate);
await scheduleT0Notification(countdown.id, userId, countdown.targetDate);
```

### For Countdown Update:
```typescript
import { rescheduleReminders, rescheduleT0Notification } from '@zhero/notifications';

// If targetDate changed:
if (input.targetDate !== existing.targetDate) {
  await rescheduleReminders(countdown.id, input.targetDate);
  await rescheduleT0Notification(countdown.id, userId, input.targetDate);
}
```

### For Countdown Delete:
```typescript
import { cancelReminders } from '@zhero/notifications';

await cancelReminders(countdownId);
```

### Add Bell to Header:
```typescript
import { NotificationBell } from '@/components/notifications';

export function Header() {
  return (
    <>
      {/* ...other components... */}
      <NotificationBell />
    </>
  );
}
```

### Add Settings Page:
Create `/apps/web/src/app/settings/notifications/page.tsx`:
```typescript
'use client';

import { NotificationSettings } from '@/components/notifications';

export default function Page() {
  return <NotificationSettings />;
}
```

---

## Quick API Reference

### Client-Side (Push Manager)
```typescript
import {
  subscribeToPush,
  unsubscribeFromPush,
  requestNotificationPermission,
  registerServiceWorker,
} from '@/lib/push-manager';

// Register service worker
await registerServiceWorker();

// Request permission and subscribe
const subscription = await subscribeToPush();

// Unsubscribe
await unsubscribeFromPush();
```

### Server-Side Services
```typescript
import {
  createDefaultReminders,
  cancelReminders,
  sendPushNotification,
  createNotification,
  getPreferences,
  updatePreferences,
} from '@zhero/notifications';

// Schedule reminders
await createDefaultReminders(countdownId, userId, targetDate);

// Send push
await sendPushNotification(userId, {
  title: 'Countdown',
  body: 'Your countdown is here!',
  tag: 'countdown-1',
  type: 'reminder',
});

// Create notification
await createNotification(userId, {
  title: 'New Reminder',
  body: 'You have a reminder!',
  type: 'reminder',
});
```

### tRPC Endpoints
```typescript
import { trpc } from '@/trpc/client';

// Get notifications
const { data } = await trpc.notifications.list.useQuery({
  limit: 10,
  offset: 0,
});

// Mark as read
await trpc.notifications.markRead.mutate({ notificationId: 'id' });

// Get preferences
const prefs = await trpc.notifications.preferences.useQuery();

// Update preferences
await trpc.notifications.updatePreferences.mutate({
  pushEnabled: true,
  reminderNotifications: true,
});

// Subscribe to push
await trpc.notifications.subscribePush.mutate({
  endpoint: subscription.endpoint,
  keys: { p256dh: '...', auth: '...' },
  deviceInfo: { userAgent: navigator.userAgent },
});
```

---

## Testing the System

### 1. Create a Countdown
- Go to app
- Create new countdown with target date in future
- Check Redis: reminders should be scheduled

### 2. Enable Push Notifications
- Click notification bell
- Click "Enable Notifications" button
- Grant browser permission
- Verify subscription saved in database

### 3. View Notifications
- Click bell icon to see panel
- Should show any notifications
- Click to mark as read
- Manage preferences in settings

### 4. Trigger Reminders (for testing)
- Modify reminder in database to have sendAt = now
- Worker should process it within 60 seconds
- Should see notification

### 5. Complete a Countdown
- Complete a countdown
- Should receive T-0 notification
- Check in-app notification appears

---

## Troubleshooting

### Reminders Not Firing?
1. Check Redis is running: `redis-cli ping` → should return PONG
2. Check worker is running and processing jobs
3. Check database for reminder records
4. Check queue: `redis-cli LLEN bull:reminders:wait`

### Push Notifications Not Working?
1. Check VAPID keys are correct in `.env.local`
2. Check browser allows notifications: browser settings
3. Check service worker registered: DevTools → Application → Service Workers
4. Check subscription in database: `select * from push_subscriptions`

### Service Worker Not Registering?
1. Check `/public/sw.js` exists
2. Check no errors in browser console
3. Force refresh (Ctrl+Shift+R)
4. Check browser DevTools → Application

### tRPC Endpoints Not Working?
1. Check app is running without errors
2. Check authenticated user exists
3. Check mutations are imported in router index
4. Check database connection

---

## Database Queries for Debugging

```sql
-- Check push subscriptions
SELECT * FROM push_subscriptions WHERE user_id = 'user123';

-- Check reminders
SELECT * FROM reminders WHERE countdown_id = 'cd123' ORDER BY send_at;

-- Check notifications
SELECT * FROM notifications WHERE user_id = 'user123' ORDER BY created_at DESC LIMIT 10;

-- Check preferences
SELECT * FROM notification_preferences WHERE user_id = 'user123';

-- Count pending reminders
SELECT COUNT(*) FROM reminders WHERE is_sent = false AND is_cancelled = false;

-- Reminders that should have been sent
SELECT * FROM reminders
WHERE send_at <= NOW()
AND is_sent = false
AND is_cancelled = false;
```

---

## Performance Tips

1. **Reminders:** Adjust worker concurrency based on your server capacity
2. **Database:** Ensure indexes are created (automatic with migration)
3. **Push Notifications:** Consider batch sending for high volume
4. **Redis:** Use memory limit and eviction policies for long-running process

---

## Common Customizations

### Change Reminder Times
Edit `/packages/notifications/src/lib/reminder-service.ts` `calculateReminderTimes()`:
```typescript
// Add custom reminder 2 days before
const twoDaysBefore = new Date(targetDate);
twoDaysBefore.setDate(twoDaysBefore.getDate() - 2);
if (twoDaysBefore > now) {
  reminders.push({ sendAt: twoDaysBefore, type: 'custom' });
}
```

### Customize Notification Message
Edit `/packages/notifications/src/queue/reminder-worker.ts` message building:
```typescript
let message = `Custom message: ${countdown.title}`;
```

### Change Polling Interval
Edit `/apps/web/src/components/notifications/notification-bell.tsx`:
```typescript
refetchInterval: 15000, // Change from 30000 to 15000 ms
```

---

## Next Steps After Setup

1. ✅ Complete basic setup above
2. ✅ Add countdown integration (see Integration Checklist)
3. ✅ Test with sample countdown
4. ✅ Add NotificationBell to header
5. ✅ Add settings page
6. ✅ Customize messaging/timing
7. ✅ Deploy to production

---

## Files to Know

- **Schema:** `/packages/database/src/schema/notifications.ts`
- **Services:** `/packages/notifications/src/lib/*.ts`
- **Queue:** `/packages/notifications/src/queue/*.ts`
- **Router:** `/apps/web/src/server/trpc/routers/notifications.ts`
- **Components:** `/apps/web/src/components/notifications/*.tsx`
- **Worker:** `/packages/notifications/src/queue/reminder-worker.ts`
- **Service Worker:** `/apps/web/public/sw.js`
- **Push Manager:** `/apps/web/src/lib/push-manager.ts`

---

## Support

For detailed information, see:
- **Integration Guide:** `/NOTIFICATION_INTEGRATION_GUIDE.md`
- **Full Summary:** `/SPEC-NOTIF-001-IMPLEMENTATION-SUMMARY.md`
- **All Files:** `/FILES_CREATED.md`

For issues:
1. Check troubleshooting above
2. Review database queries
3. Check browser console for errors
4. Check server logs for errors
5. Check Redis connection

---

**Status:** Ready for production integration
**Last Updated:** December 7, 2024
**Version:** SPEC-NOTIF-001 v0.1.0
