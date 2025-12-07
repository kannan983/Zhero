# SPEC-TIMER-001: Acceptance Criteria

## Test Scenarios

### Scenario 1: Timer Display Accuracy

```gherkin
Feature: Timer Display

Scenario: Timer shows correct remaining time
  Given I have a countdown with target date "2025-01-15 09:00:00 UTC"
  And current time is "2025-01-13 09:00:00 UTC"
  When I view the countdown timer
  Then the timer should display "T- 02 : 00 : 00 : 00"
  And the label should show "days hrs min sec"

Scenario: Timer updates every second
  Given I am viewing a countdown timer
  When 5 seconds pass in real time
  Then the seconds display should decrement by 5
  And flip animation should play 5 times

Scenario: Timer handles days over 99
  Given I have a countdown 365 days in the future
  When I view the timer
  Then days should display as "365" (3 digits)
  And timer should be formatted correctly

Scenario: Timer hides days when less than 24 hours
  Given I have a countdown with 23 hours, 59 minutes remaining
  When I view the timer
  Then days section should be hidden
  And only hours, minutes, seconds should display
  And warning state (yellow) should be active
```

---

### Scenario 2: T- to T+ Transition

```gherkin
Feature: State Transition

Scenario: Timer transitions from T- to T+
  Given I have a countdown with 3 seconds remaining (T- 00:00:00:03)
  When 3 seconds pass
  Then at T-0:
    - Confetti animation should play
    - Timer should pause briefly
  And after animation:
    - Prefix should change from "T-" to "T+"
    - Timer should show "T+ 00 : 00 : 00 : 01" (counting up)
    - Red pulsing border should appear

Scenario: T+ timer counts upward
  Given a countdown has been in T+ state for 2 hours
  When I view the timer
  Then timer should show "T+ 00 : 02 : XX : XX"
  And time should increase each second

Scenario: T+ continues until completion
  Given a countdown is in T+ state for 7 days
  When I view the timer
  Then timer should show "T+ 07 : XX : XX : XX"
  And countdown should not auto-complete
```

---

### Scenario 3: Visual Warning Escalation

```gherkin
Feature: T+ Visual Warning

Scenario: Initial overdue state (0-1 hour)
  Given a countdown just entered T+ state (5 minutes ago)
  When I view the countdown card
  Then red pulsing border should animate every 2 seconds
  And border color should be red

Scenario: Escalated overdue state (1-24 hours)
  Given a countdown has been overdue for 6 hours
  When I view the countdown card
  Then red pulsing border should animate every 1 second (faster)
  And pulsing should be more pronounced

Scenario: Critical overdue state (24+ hours)
  Given a countdown has been overdue for 2 days
  When I view the countdown card
  Then red pulsing border should animate every 0.5 seconds
  And background should have subtle red tint
  And warning icon should be visible
```

---

### Scenario 4: Flip Clock Animation

```gherkin
Feature: Flip Clock Animation

Scenario: Digit flips on change
  Given I am viewing a countdown at "T- 00:00:00:05"
  When the timer reaches "T- 00:00:00:04"
  Then the seconds digit "5" should flip to "4"
  And flip animation should take ~300ms
  And animation should use 3D perspective effect

Scenario: Multiple digits flip together
  Given I am viewing a countdown at "T- 00:00:59:59"
  When the timer reaches "T- 00:01:00:00"
  Then all four digit groups should animate
  And transitions should be smooth and coordinated

Scenario: Animation respects reduced motion
  Given user has "prefers-reduced-motion: reduce" setting
  When digits change
  Then instant swap should occur (no flip animation)
  And time should still be accurate
```

---

### Scenario 5: Complete Task Flow

```gherkin
Feature: Task Completion

Scenario: User completes task with correct password
  Given I have active countdown "Project Deadline"
  And I click "Complete Task" button
  When the password modal appears
  And I enter my correct account password
  And I click "Complete Task" in the modal
  Then countdown should be marked as completed
  And timer should stop
  And confetti celebration should play
  And Hero Points notification should appear

Scenario: User enters wrong password
  Given I am in the complete task modal for "My Countdown"
  When I enter password "wrongpassword123"
  And I click "Complete Task"
  Then error message "Invalid password" should appear
  And password field should be cleared
  And countdown should NOT be completed
  And I should be able to retry

Scenario: User cancels completion
  Given I opened the complete task modal
  When I click "Cancel" button
  Then modal should close
  And countdown should remain active
  And timer should continue running
```

---

### Scenario 6: Browser Notifications

```gherkin
Feature: T-0 Notification

Scenario: Notification sent when countdown reaches zero
  Given I have notification permission granted
  And countdown "Exam Time" has 5 seconds remaining
  When countdown reaches T-0
  Then browser notification should appear
  And notification title should be "Countdown Reached!"
  And notification body should mention "Exam Time"

Scenario: No notification without permission
  Given I have NOT granted notification permission
  When countdown reaches T-0
  Then no browser notification should appear
  But in-app celebration should still play

Scenario: Notification sent when app in background
  Given countdown "Background Test" has 10 seconds remaining
  And I switch to another browser tab
  When 10 seconds pass (countdown reaches T-0)
  Then browser notification should still be sent
  And when I return to app, timer should show T+ state
```

---

### Scenario 7: Progress Bar Display

```gherkin
Feature: Progress Bar

Scenario: Progress bar shows remaining percentage
  Given countdown was created 10 days ago
  And target is 10 days from now (50% elapsed)
  When I view the countdown
  Then progress bar should show approximately 50%
  And color should be green (healthy state)

Scenario: Progress bar at warning level
  Given countdown has less than 24 hours remaining
  And 95% of total time has elapsed
  When I view the countdown
  Then progress bar should show approximately 5%
  And color should be yellow (warning state)

Scenario: Progress bar at zero for overdue
  Given countdown is in T+ state
  When I view the countdown
  Then progress bar should show 0%
  And color should be red (danger state)
```

---

### Scenario 8: Performance & Visibility

```gherkin
Feature: Performance

Scenario: Timer pauses when not visible
  Given I have 10 countdown cards on dashboard
  And I scroll down so first card is not visible
  When 10 seconds pass
  Then hidden card's interval should be paused (no CPU usage)
  When I scroll back up
  Then timer should show correct time (no drift)
  And animation should resume

Scenario: Multiple timers don't degrade performance
  Given I have 50 active countdowns displayed
  When all timers are ticking
  Then page should maintain 60fps
  And memory usage should be stable
  And CPU usage should be reasonable

Scenario: Tab visibility handling
  Given I have countdown timer running
  When I switch to another browser tab
  And I wait 5 minutes
  And I return to Zhero tab
  Then timer should immediately show accurate time
  And there should be no visual glitch or flash
```

---

## Edge Cases

### Edge Case 1: Timezone Change

```gherkin
Scenario: User travels across timezones
  Given I created countdown in UTC+5:30 (IST)
  And target is "2025-01-15 09:00:00 IST"
  When I travel and change device timezone to UTC-8 (PST)
  Then timer should show same absolute time remaining
  And target should display as "2025-01-14 19:30:00 PST"
```

### Edge Case 2: Very Long Countdown

```gherkin
Scenario: Countdown spanning years
  Given I create countdown 1000 days in the future
  When I view the timer
  Then days should display correctly as "1000"
  And timer should function normally
```

### Edge Case 3: Completion During T+ State

```gherkin
Scenario: Completing an overdue countdown
  Given countdown "Late Task" has been overdue for 3 days
  When I click "Complete Task"
  And enter correct password
  Then countdown should be marked complete
  And completedEarly should be FALSE
  And T+ timer should stop at current value
```

---

## Accessibility Criteria

| Criteria | Requirement |
|----------|-------------|
| Screen reader | Timer value announced via aria-live="polite" |
| Motion | Animation disabled when prefers-reduced-motion |
| Color blindness | States indicated by icons, not just color |
| Keyboard | Complete button accessible via keyboard |
| Focus | Modal traps focus when open |

---

## Performance Criteria

| Metric | Target |
|--------|--------|
| Frame rate | 60fps during animations |
| Memory per timer | < 50KB |
| CPU per timer (idle) | < 0.1% |
| Animation duration | 300ms |
| Time accuracy | Within 1 second |

---

## Definition of Done

- [ ] All scenarios pass
- [ ] Performance targets met
- [ ] Accessibility verified
- [ ] Cross-browser tested (Chrome, Firefox, Safari)
- [ ] Mobile tested (iOS Safari, Android Chrome)
- [ ] Dark mode tested
- [ ] Reduced motion tested
