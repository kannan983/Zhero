# SPEC-COUNTDOWN-001: Acceptance Criteria

## Test Scenarios

### Scenario 1: Create Countdown

```gherkin
Feature: Create Countdown

Scenario: User creates countdown successfully
  Given I am logged in as a FREE user with 2 active countdowns
  And I am on the dashboard
  When I click "New Countdown"
  And I enter title "Launch MVP"
  And I set target date to "2025-01-15 09:00"
  And I click "Create"
  Then the countdown should be created
  And I should see "Launch MVP" in my countdown list
  And my active countdown count should be 3

Scenario: User creates countdown with optional fields
  Given I am logged in
  When I create a countdown with:
    | title       | Complete Course     |
    | description | Finish React course |
    | color       | #10b981             |
    | targetDate  | 2025-02-01          |
  Then countdown should have description "Finish React course"
  And countdown card should have green color (#10b981)

Scenario: User creates countdown with past date (should fail)
  Given I am logged in
  When I try to create a countdown with target date "2024-01-01"
  Then I should see validation error "Target date must be in future"
  And no countdown should be created
```

---

### Scenario 2: Free Tier Limit

```gherkin
Feature: Free Tier Limit

Scenario: FREE user hits countdown limit
  Given I am logged in as a FREE user
  And I have exactly 5 active countdowns
  When I try to create a new countdown
  Then I should see error "Free plan limit reached (5/5 active countdowns)"
  And I should see "Upgrade to Premium" button
  And no countdown should be created

Scenario: FREE user can create after completing one
  Given I am logged in as a FREE user with 5 active countdowns
  When I complete countdown "Old Task"
  Then my active countdown count becomes 4
  When I try to create a new countdown
  Then the countdown should be created successfully

Scenario: Premium user has no limit
  Given I am logged in as a PREMIUM user
  And I have 50 active countdowns
  When I create a new countdown
  Then the countdown should be created successfully
  And I should not see any limit warning
```

---

### Scenario 3: Update Countdown

```gherkin
Feature: Update Countdown

Scenario: User updates countdown title
  Given I have a countdown "Old Title"
  When I edit the countdown
  And I change title to "New Title"
  And I save changes
  Then the countdown title should be "New Title"
  And the updatedAt timestamp should change

Scenario: User cannot update target date of completed countdown
  Given I have a completed countdown "Finished Task"
  When I try to edit the countdown
  Then the target date field should be disabled
  And I should see message "Cannot change date of completed countdown"

Scenario: User updates their own countdown only
  Given I am logged in as user A
  And user B has a countdown with ID "abc123"
  When I try to update countdown "abc123"
  Then I should get 404 Not Found
```

---

### Scenario 4: Delete Countdown

```gherkin
Feature: Delete Countdown

Scenario: FREE user deletes countdown (hard delete)
  Given I am logged in as a FREE user
  And I have countdown "Temporary Task"
  When I click delete on "Temporary Task"
  And I confirm deletion
  Then the countdown should be permanently deleted
  And it should not appear in any list

Scenario: PREMIUM user deletes countdown (soft delete)
  Given I am logged in as a PREMIUM user
  And I have countdown "Important Memory"
  When I click delete on "Important Memory"
  And I confirm deletion
  Then the countdown should be archived (not permanently deleted)
  And it should appear in Memory Garden archive

Scenario: Delete requires confirmation
  Given I have countdown "Accidental Delete Test"
  When I click delete
  Then I should see confirmation modal
  And countdown should not be deleted until I confirm
```

---

### Scenario 5: Complete Countdown

```gherkin
Feature: Complete Countdown

Scenario: User completes countdown early (before deadline)
  Given I have active countdown "Exam Prep" with target date tomorrow
  And current time is before target date
  When I click "Complete Task"
  And I enter my correct account password
  And I click "Confirm Completion"
  Then countdown should be marked as completed
  And completedEarly should be true
  And I should receive +1 Hero Point
  And I should see harvest animation

Scenario: User completes countdown late (after deadline)
  Given I have overdue countdown "Late Task" in T+ state
  When I click "Complete Task"
  And I enter my correct account password
  Then countdown should be marked as completed
  And completedEarly should be false
  And I should receive 0 Hero Points
  And T+ counter should stop

Scenario: User enters wrong password
  Given I have countdown "Protected Task"
  When I click "Complete Task"
  And I enter wrong password "wrongpass"
  Then I should see error "Invalid password"
  And countdown should NOT be completed
  And failed attempt should be logged
```

---

### Scenario 6: Pin/Feature Countdown

```gherkin
Feature: Pin Countdown

Scenario: User pins a countdown
  Given I have countdown "Important Deadline" that is not pinned
  When I click "Pin" on "Important Deadline"
  Then isPinned should be true
  And "Important Deadline" should appear in featured slot

Scenario: Pinning unpins previously pinned
  Given countdown "Task A" is currently pinned
  And countdown "Task B" is not pinned
  When I pin "Task B"
  Then "Task B" should be pinned
  And "Task A" should no longer be pinned
  And only one countdown should be pinned total

Scenario: User unpins countdown
  Given countdown "Pinned Task" is pinned
  When I click "Unpin" on "Pinned Task"
  Then isPinned should be false
  And featured slot should be empty
```

---

### Scenario 7: List and Filter

```gherkin
Feature: List Countdowns

Scenario: User views active countdowns
  Given I have 3 active and 2 completed countdowns
  When I filter by status "active"
  Then I should see only 3 countdowns
  And all should have isCompleted = false

Scenario: User sorts by target date
  Given I have countdowns with dates:
    | title   | targetDate |
    | Task A  | 2025-01-15 |
    | Task B  | 2025-01-10 |
    | Task C  | 2025-01-20 |
  When I sort by targetDate ascending
  Then the order should be Task B, Task A, Task C

Scenario: Countdown list shows limit for FREE user
  Given I am a FREE user with 3 active countdowns
  When I view my dashboard
  Then I should see "3/5 countdowns used"
  And I should see upgrade prompt when at 4+
```

---

### Scenario 8: Real-time Sync

```gherkin
Feature: Real-time Sync

Scenario: Countdown appears on all devices
  Given I am logged in on web browser and mobile app
  When I create countdown "Sync Test" on web
  Then within 1 second, "Sync Test" should appear on mobile
  And both should show identical data

Scenario: Update reflects immediately
  Given I am logged in on two browser tabs
  And I have countdown "Shared View"
  When I update title on Tab 1
  Then Tab 2 should show new title within 1 second
  Without manual refresh

Scenario: Reconnection after disconnect
  Given I am connected via WebSocket
  When my connection drops
  And reconnects after 5 seconds
  Then I should receive any missed updates
  And my countdown list should be current
```

---

## Edge Cases

### Edge Case 1: Timezone Handling

```gherkin
Scenario: Countdown works across timezones
  Given I create countdown with target "2025-01-15 09:00" in IST (UTC+5:30)
  When I view the countdown in PST (UTC-8)
  Then target should display as "2025-01-14 19:30" PST
  And countdown timer should be accurate
```

### Edge Case 2: Concurrent Pin

```gherkin
Scenario: Two tabs pin different countdowns simultaneously
  Given I have Tab 1 and Tab 2 open
  When Tab 1 pins "Task A" and Tab 2 pins "Task B" at same time
  Then only one countdown should end up pinned (last write wins)
  And UI should sync to show correct pinned state
```

### Edge Case 3: Complete During Update

```gherkin
Scenario: Countdown completes while editing
  Given I am editing countdown "Race Condition"
  And another tab completes the same countdown
  When I try to save my edit
  Then I should see message "Countdown was completed, cannot edit"
  And my changes should be discarded
```

---

## Performance Criteria

| Operation | Target | Measurement |
|-----------|--------|-------------|
| List 100 countdowns | < 200ms | Load testing |
| Create countdown | < 300ms | APM |
| Real-time propagation | < 1s | E2E test |
| Bulk operations | N/A | Not supported in MVP |

---

## Security Criteria

| Criteria | Verification |
|----------|--------------|
| User can only access own countdowns | 404 on other user's countdown |
| Password required for completion | Cannot bypass modal |
| No countdown enumeration | IDs are cuid, not sequential |

---

## Definition of Done

- [ ] All scenarios pass
- [ ] Performance targets met
- [ ] Security criteria verified
- [ ] Real-time sync tested
- [ ] Mobile + web tested
- [ ] Code review complete
