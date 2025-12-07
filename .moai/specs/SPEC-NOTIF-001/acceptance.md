# SPEC-NOTIF-001: Acceptance Criteria

## Test Scenarios

### Scenario 1: Push Permission Request

```gherkin
Feature: Push Notification Permission

Scenario: User grants push notification permission
  Given I am a logged-in user
  And browser supports push notifications
  When I click "Enable Notifications" button
  Then browser permission prompt should appear
  When I click "Allow"
  Then subscription should be stored in database
  And success message "Notifications enabled!" should appear
  And notification bell should appear in header

Scenario: User denies push notification permission
  Given I am a logged-in user
  When I click "Enable Notifications" button
  And I click "Block" on browser prompt
  Then no subscription should be stored
  And message "Notifications blocked. Enable in browser settings." should appear
```

---

### Scenario 2: Default Reminder Creation

```gherkin
Feature: Default Reminders

Scenario: Reminders created for new countdown
  Given I create countdown "Project Deadline" with target date 14 days from now
  When the countdown is saved
  Then two reminders should be created:
    | type | scheduled                    |
    | week | 7 days before target (7 days from now) |
    | day  | 1 day before target (13 days from now) |
  And reminders should be marked as pending

Scenario: Week reminder skipped for short countdown
  Given I create countdown "Quick Task" with target date 3 days from now
  When the countdown is saved
  Then only 1 reminder should be created (1 day before)
  And no week reminder should exist

Scenario: Day reminder skipped for very short countdown
  Given I create countdown "Urgent" with target date 12 hours from now
  When the countdown is saved
  Then no reminders should be created
```

---

### Scenario 3: Reminder Delivery

```gherkin
Feature: Reminder Notification Delivery

Scenario: Week reminder delivered on time
  Given I have countdown "Big Project" with reminder scheduled for now
  And I have push notifications enabled
  When the reminder job processes
  Then I should receive push notification "Countdown Reminder"
  And notification body should say "Big Project - 7 days remaining"
  And notification should appear in my in-app inbox

Scenario: Reminder not sent if countdown completed
  Given I have countdown "Done Task" with reminder scheduled for now
  And I have already completed "Done Task"
  When the reminder job processes
  Then no notification should be sent
  And reminder should be marked as cancelled

Scenario: Reminder not sent if preferences disabled
  Given I have disabled "Reminder Notifications" in settings
  And I have countdown with reminder scheduled for now
  When the reminder job processes
  Then no push notification should be sent
  But in-app notification may still be created (based on settings)
```

---

### Scenario 4: T-0 Notification

```gherkin
Feature: T-0 Notification

Scenario: Notification sent when countdown reaches zero
  Given I have countdown "Meeting" reaching T-0 in 10 seconds
  And I have push notifications enabled
  When countdown reaches exactly zero
  Then push notification should be sent within 1 minute
  And notification title should be "Countdown Reached!"
  And notification body should say "Meeting has reached zero!"

Scenario: T-0 notification works with app in background
  Given I have countdown reaching T-0 in 30 seconds
  And I minimize the browser
  When countdown reaches zero
  Then I should still receive push notification
  And clicking notification should bring me to the countdown

Scenario: No T-0 for already completed countdown
  Given countdown "Finished" was already completed before deadline
  When original target date passes
  Then no T-0 notification should be sent
```

---

### Scenario 5: In-App Notification Inbox

```gherkin
Feature: Notification Inbox

Scenario: View notifications list
  Given I have 5 notifications (3 unread, 2 read)
  When I click the notification bell
  Then I should see dropdown with 5 notifications
  And unread notifications should have indicator
  And notifications should be sorted newest first

Scenario: Mark notification as read
  Given I have an unread notification "Project Reminder"
  When I click on the notification
  Then it should be marked as read
  And unread count badge should decrease by 1

Scenario: Mark all as read
  Given I have 5 unread notifications
  When I click "Mark all as read"
  Then all notifications should be marked as read
  And unread badge should disappear

Scenario: Delete notification
  Given I have notification "Old Reminder"
  When I click delete on "Old Reminder"
  Then notification should be removed from list
  And confirmation should not be required (instant delete)
```

---

### Scenario 6: Notification Preferences

```gherkin
Feature: Notification Preferences

Scenario: User disables reminder notifications
  Given I am in notification settings
  When I toggle off "Reminder Notifications"
  And I save preferences
  Then future reminders should not send push notifications
  But T-0 notifications should still work

Scenario: User disables all push notifications
  Given I am in notification settings
  When I toggle off "Push Notifications" master switch
  Then all push notifications should stop
  And in-app notifications should still appear

Scenario: Default preferences for new user
  Given I am a new user
  When I view notification settings
  Then all notification types should be enabled by default
  Except "Marketing Notifications" which should be disabled
```

---

### Scenario 7: Countdown Updates Affect Reminders

```gherkin
Feature: Reminder Rescheduling

Scenario: Reminders rescheduled when deadline changes
  Given I have countdown "Flexible Deadline" with target in 14 days
  And reminders are scheduled for 7 days and 1 day before
  When I change target date to 21 days from now
  Then reminders should be rescheduled to new times:
    | type | new scheduled                |
    | week | 14 days from now (7 before new target) |
    | day  | 20 days from now (1 before new target) |

Scenario: Reminders cancelled when countdown deleted
  Given I have countdown "To Delete" with scheduled reminders
  When I delete the countdown
  Then all associated reminders should be cancelled
  And pending jobs should be removed from queue
```

---

## Edge Cases

### Edge Case 1: Multiple Browser Subscriptions

```gherkin
Scenario: User receives notification on multiple browsers
  Given I have push subscribed on Chrome and Firefox
  When a notification is triggered
  Then both browsers should receive the notification
  And both should show the same content
```

### Edge Case 2: Expired Push Subscription

```gherkin
Scenario: Stale subscription is cleaned up
  Given my push subscription has expired
  When server attempts to send notification
  Then push should fail with 410 status
  And subscription should be deleted from database
  And I should be prompted to re-subscribe
```

### Edge Case 3: Notification Overflow

```gherkin
Scenario: Old notifications are purged
  Given I have 100 notifications (max limit)
  When a new notification arrives
  Then oldest notification should be deleted
  And new notification should be added
  And total count should remain 100
```

---

## Push Notification Content Examples

### Reminder Notification
```json
{
  "title": "Countdown Reminder",
  "body": "Project Launch - 1 day remaining",
  "icon": "/icons/icon-192x192.png",
  "badge": "/icons/badge-72x72.png",
  "tag": "reminder-clx123",
  "data": {
    "url": "/countdown/clxabc123",
    "countdownId": "clxabc123",
    "type": "reminder"
  }
}
```

### T-0 Notification
```json
{
  "title": "Countdown Reached!",
  "body": "Project Launch has reached zero!",
  "icon": "/icons/icon-192x192.png",
  "badge": "/icons/badge-72x72.png",
  "tag": "t-zero-clx123",
  "data": {
    "url": "/countdown/clxabc123",
    "countdownId": "clxabc123",
    "type": "t-zero"
  }
}
```

---

## Performance Criteria

| Metric | Target |
|--------|--------|
| Push send latency | < 500ms |
| Reminder job processing | < 1 minute of scheduled time |
| Inbox load time | < 200ms |
| Unread count update | Real-time via socket |

---

## Browser Support Matrix

| Browser | Push | Service Worker | Notes |
|---------|------|----------------|-------|
| Chrome 50+ | Yes | Yes | Full support |
| Firefox 44+ | Yes | Yes | Full support |
| Edge 17+ | Yes | Yes | Full support |
| Safari 16+ | Limited | Yes | Requires user interaction |
| iOS Safari | PWA only | Yes | Must add to home screen |

---

## Definition of Done

- [ ] All scenarios pass
- [ ] Push notifications work on Chrome, Firefox, Edge
- [ ] Service worker registered correctly
- [ ] Reminders create on countdown create
- [ ] T-0 notifications reliable
- [ ] In-app inbox functional
- [ ] Preferences working
- [ ] Old notifications purged
