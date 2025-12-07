# SPEC-NOTIF-001: Notification System

---
id: SPEC-NOTIF-001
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

This specification defines the notification system for Zhero, supporting browser push notifications and in-app notification inbox. The system reminds users of upcoming deadlines and notifies them when countdowns reach zero.

## Context

Notifications are critical for a countdown app:
- Users need reminders before deadlines
- T-0 notification must be reliable even when app is in background
- Premium users can customize reminder timing
- All users get default 1-day and 1-week reminders

## Dependencies

- **SPEC-AUTH-001**: User authentication for notification preferences
- **SPEC-COUNTDOWN-001**: Countdown data for reminder scheduling
- **SPEC-TIMER-001**: T-0 event triggers notification

---

## Functional Requirements

### FR-1: Browser Push Notifications (MUST)

**FR-1.1**: The system SHALL support Web Push API for browser notifications.

**FR-1.2**: WHEN user grants permission, the system SHALL:
- Store push subscription in database
- Associate subscription with user account
- Support multiple subscriptions per user (multiple browsers/devices)

**FR-1.3**: Push notifications SHALL be sent for:
- Countdown reminders (configurable times)
- T-0 countdown reached
- Hero Points earned (optional, user setting)

**FR-1.4**: Notification payload format:
```typescript
{
  title: string,       // "Countdown Alert!"
  body: string,        // "Project Launch in 1 day"
  icon: string,        // App icon URL
  badge: string,       // Notification badge
  tag: string,         // Unique ID for deduplication
  data: {
    countdownId: string,
    type: 'reminder' | 't-zero' | 'hero-points',
    url: string        // Deep link to countdown
  }
}
```

### FR-2: In-App Notifications (MUST)

**FR-2.1**: The system SHALL provide an in-app notification inbox.

**FR-2.2**: In-app notifications SHALL include:
- Reminders delivered when app is open
- System announcements
- Achievement notifications (Hero Points)
- Feature announcements (optional)

**FR-2.3**: Notification inbox SHALL support:
- Mark as read
- Mark all as read
- Delete notification
- Pagination (20 per page)

**FR-2.4**: Unread count SHALL be displayed in header badge.

### FR-3: Default Reminders (MUST)

**FR-3.1**: FREE users SHALL receive default reminders:
- 1 week before deadline (7 days)
- 1 day before deadline (24 hours)

**FR-3.2**: Reminders SHALL be created automatically when countdown is created.

**FR-3.3**: IF countdown deadline is less than 7 days away, 1-week reminder is skipped.

**FR-3.4**: IF countdown deadline is less than 1 day away, 1-day reminder is skipped.

### FR-4: Custom Reminders (PREMIUM)

**FR-4.1**: PREMIUM users SHALL be able to:
- Add custom reminder times per countdown
- Choose from presets: 1 hour, 6 hours, 1 day, 3 days, 1 week, 2 weeks, 1 month
- Set up to 5 reminders per countdown

**FR-4.2**: FREE users attempting to add custom reminders SHALL see upgrade prompt.

### FR-5: T-0 Notification (MUST)

**FR-5.1**: WHEN countdown reaches zero (T-0), the system SHALL:
- Send browser push notification (if permitted)
- Add to in-app notification inbox
- Include "Countdown reached!" message

**FR-5.2**: T-0 notification SHALL be delivered regardless of:
- App open/closed state
- Browser tab active/inactive
- Device sleep state (within push limitations)

**FR-5.3**: T-0 notification SHALL NOT be sent for:
- Already completed countdowns
- Deleted countdowns

### FR-6: Notification Preferences (MUST)

**FR-6.1**: Users SHALL control notification preferences:
```typescript
{
  pushEnabled: boolean,           // Master push switch
  reminderNotifications: boolean, // Reminders
  completionNotifications: boolean, // T-0 alerts
  heroPointNotifications: boolean, // Points earned
  marketingNotifications: boolean, // Feature announcements
}
```

**FR-6.2**: All notifications SHOULD be enabled by default.

**FR-6.3**: Users SHALL be able to mute specific countdowns.

### FR-7: Reminder Scheduling (MUST)

**FR-7.1**: Reminders SHALL be scheduled as background jobs.

**FR-7.2**: Scheduling approach:
- Store reminder records in database with `sendAt` timestamp
- Background worker processes due reminders every minute
- Mark reminder as `sent` after delivery
- Handle failures with retry (max 3 attempts)

**FR-7.3**: IF countdown is completed or deleted before reminder, the reminder SHALL be cancelled.

**FR-7.4**: IF countdown deadline is updated, reminders SHALL be rescheduled.

### FR-8: Notification Storage (MUST)

**FR-8.1**: In-app notifications SHALL be stored for 30 days.

**FR-8.2**: Older notifications SHALL be automatically purged.

**FR-8.3**: Notification storage limit: 100 per user.

---

## Non-Functional Requirements

### NFR-1: Reliability (MUST)

**NFR-1.1**: T-0 notifications MUST have 99% delivery rate.

**NFR-1.2**: Reminder delivery SHOULD be within 1 minute of scheduled time.

**NFR-1.3**: Failed notifications MUST retry up to 3 times.

### NFR-2: Performance (SHOULD)

**NFR-2.1**: Notification inbox load SHOULD be under 200ms.

**NFR-2.2**: Push notification send SHOULD be under 500ms.

**NFR-2.3**: Background job processing SHOULD handle 1000 notifications/minute.

### NFR-3: Privacy (MUST)

**NFR-3.1**: Notification content SHOULD NOT expose sensitive data.

**NFR-3.2**: Push subscriptions MUST be encrypted at rest.

---

## Interface Requirements

### Database Schema

```typescript
// Push subscriptions
export const pushSubscriptions = pgTable('push_subscriptions', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  endpoint: text('endpoint').notNull(),
  p256dh: text('p256dh').notNull(),
  auth: text('auth').notNull(),
  deviceInfo: text('device_info'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('push_sub_user_id_idx').on(table.userId),
  endpointIdx: index('push_sub_endpoint_idx').on(table.endpoint),
}));

// Reminders (scheduled notifications)
export const reminders = pgTable('reminders', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  countdownId: text('countdown_id').notNull().references(() => countdowns.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  sendAt: timestamp('send_at').notNull(),
  type: text('type').notNull(), // 'hour' | 'day' | 'week' | 'custom'
  isSent: boolean('is_sent').default(false).notNull(),
  isCancelled: boolean('is_cancelled').default(false).notNull(),
  sentAt: timestamp('sent_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  sendAtIdx: index('reminder_send_at_idx').on(table.sendAt, table.isSent),
  countdownIdx: index('reminder_countdown_idx').on(table.countdownId),
}));

// In-app notifications
export const notifications = pgTable('notifications', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  body: text('body').notNull(),
  type: text('type').notNull(), // 'reminder' | 't-zero' | 'hero-points' | 'system'
  isRead: boolean('is_read').default(false).notNull(),
  data: jsonb('data'), // Additional metadata
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('notification_user_id_idx').on(table.userId),
  createdAtIdx: index('notification_created_at_idx').on(table.createdAt),
}));

// User notification preferences
export const notificationPreferences = pgTable('notification_preferences', {
  userId: text('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  pushEnabled: boolean('push_enabled').default(true).notNull(),
  reminderNotifications: boolean('reminder_notifications').default(true).notNull(),
  completionNotifications: boolean('completion_notifications').default(true).notNull(),
  heroPointNotifications: boolean('hero_point_notifications').default(true).notNull(),
  marketingNotifications: boolean('marketing_notifications').default(false).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
```

### tRPC Router

```typescript
// notifications router
notifications.list
  Input: { limit?: number, offset?: number, unreadOnly?: boolean }
  Output: { notifications: Notification[], unreadCount: number, hasMore: boolean }

notifications.markRead
  Input: { id: string }
  Output: { success: boolean }

notifications.markAllRead
  Input: {}
  Output: { count: number }

notifications.delete
  Input: { id: string }
  Output: { success: boolean }

notifications.preferences
  Input: {}
  Output: NotificationPreferences

notifications.updatePreferences
  Input: Partial<NotificationPreferences>
  Output: NotificationPreferences

// push subscriptions
notifications.subscribePush
  Input: { subscription: PushSubscription }
  Output: { success: boolean }

notifications.unsubscribePush
  Input: {}
  Output: { success: boolean }
```

### Service Worker

```typescript
// public/sw.js
self.addEventListener('push', (event) => {
  const data = event.data?.json();

  const options = {
    body: data.body,
    icon: '/icon-192.png',
    badge: '/badge-72.png',
    tag: data.tag,
    data: data.data,
    actions: [
      { action: 'open', title: 'View' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'open' || event.action === '') {
    const url = event.notification.data?.url || '/';
    event.waitUntil(clients.openWindow(url));
  }
});
```

---

## Design Constraints

### DC-1: Technology

- Web Push API for browser notifications
- web-push npm package for server-side push
- Service Worker for background notification handling
- PostgreSQL for notification storage
- Background job queue (BullMQ or similar)

### DC-2: Browser Support

- Chrome 50+
- Firefox 44+
- Edge 17+
- Safari 16+ (limited push support)

### DC-3: Mobile Limitations

- PWA required for push on iOS
- Android Chrome supports push natively

---

## Acceptance Criteria

### AC-1: Push Permission Request

**GIVEN** a new user on the dashboard
**WHEN** they click "Enable Notifications" button
**THEN** browser should prompt for notification permission
**AND** if granted, subscription should be stored
**AND** confirmation message should appear

### AC-2: Reminder Delivery

**GIVEN** I have countdown "Project Deadline" with target date in 2 days
**WHEN** 1 day passes (24 hours before deadline)
**THEN** I should receive push notification "Project Deadline in 1 day"
**AND** notification should appear in in-app inbox

### AC-3: T-0 Notification

**GIVEN** I have countdown "Meeting" reaching T-0
**WHEN** countdown reaches exactly zero
**THEN** push notification should be sent within 1 minute
**AND** notification should say "Countdown reached! Meeting"
**AND** clicking notification should open the countdown

### AC-4: In-App Inbox

**GIVEN** I have 5 unread notifications
**WHEN** I click the notification bell in header
**THEN** I should see dropdown/modal with notifications
**AND** unread badge should show "5"
**AND** I can mark as read or delete

### AC-5: Preference Control

**GIVEN** I want to disable reminder notifications
**WHEN** I toggle "Reminder Notifications" off in settings
**THEN** I should stop receiving reminder push notifications
**AND** T-0 notifications should still work (if enabled)

---

## Out of Scope

- Email notifications (Phase 2)
- SMS notifications (Phase 2)
- Mobile push (requires native app)
- Scheduled quiet hours
- Notification sounds (browser controls this)

---

## References

- [Web Push API](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)
- [Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [web-push npm](https://www.npmjs.com/package/web-push)
