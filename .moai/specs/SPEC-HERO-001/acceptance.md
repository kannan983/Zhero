# SPEC-HERO-001: Acceptance Criteria

## Test Scenarios

### Scenario 1: Early Completion Award

```gherkin
Feature: Early Completion Points

Scenario: User completes countdown before deadline
  Given I have an active countdown "Project Launch"
  And the deadline is tomorrow (not yet reached)
  When I complete the countdown with password confirmation
  Then I should receive +1 Hero Point
  And notification should show "+1 Hero Point"
  And my total Hero Points should increase by 1
  And history should show "early_completion" entry

Scenario: Points badge updates immediately
  Given my current Hero Points total is 10
  When I complete a countdown early
  Then the Hero Points badge in header should update to 11
  And the update should animate (brief flash/pulse)
```

---

### Scenario 2: Late Completion (No Penalty)

```gherkin
Feature: Late Completion No Penalty

Scenario: User completes countdown after deadline
  Given I have an overdue countdown "Missed Deadline" (T+ state)
  When I complete the countdown with password confirmation
  Then I should receive 0 Hero Points
  And notification should show "Completed (0 Hero Points)"
  And my total Hero Points should remain unchanged
  And streak should reset to 0

Scenario: Late completion does not subtract points
  Given my current Hero Points total is 25
  And I have an overdue countdown
  When I complete it
  Then my total should still be 25 (not less)
  And no negative point entry in history
```

---

### Scenario 3: Streak Bonus

```gherkin
Feature: Streak Bonus

Scenario: User earns streak bonus at 3 completions
  Given I have completed 2 countdowns on time (streak = 2)
  And streak indicator shows "2 (1 to bonus)"
  When I complete a 3rd countdown on time
  Then I should receive +1 (early) + 2 (streak bonus) = +3 total
  And notification should show "Streak Bonus! +2"
  And streak indicator should show "3"
  And history should have two entries for this completion

Scenario: Streak continues after bonus
  Given I just received streak bonus at streak 3
  When I complete a 4th countdown on time
  Then I should receive +1 (early completion only)
  And streak should be 4
  And streak indicator should show "4 (2 to bonus)"

Scenario: Next streak bonus at 6 completions
  Given my streak is 5
  When I complete a 6th countdown on time
  Then I should receive +1 + 2 = +3 total
  And notification should show "Streak Bonus! +2"

Scenario: Streak resets on late completion
  Given my streak is 5
  When I complete a countdown late (T+ state)
  Then my streak should reset to 0
  And streak indicator should disappear (streak = 0)
  And next on-time completion starts fresh streak
```

---

### Scenario 4: First Completion Bonus

```gherkin
Feature: First Completion Bonus

Scenario: New user gets welcome bonus
  Given I am a new user who has never completed a countdown
  When I complete my first countdown (even if late)
  Then I should receive +1 Hero Point (first completion bonus)
  And notification should show "Welcome! +1 Hero Point"
  And history should show "first_completion" reason

Scenario: First completion bonus is one-time only
  Given I have already completed one countdown before
  When I complete my second countdown
  Then I should NOT receive first completion bonus
  And only early/late points should apply

Scenario: First completion + early completion combo
  Given I am a new user
  When I complete my first countdown EARLY
  Then I should receive +1 (first) + 1 (early) = +2 total
  And history should have two entries
```

---

### Scenario 5: Points Display

```gherkin
Feature: Points Display

Scenario: Hero Points badge in header
  Given I am logged in
  When I view any page in the app
  Then I should see my Hero Points total in the header
  And the display should show star icon + number
  And badge should be styled (yellow/gold theme)

Scenario: Points history view
  Given I have earned Hero Points multiple times
  When I click on the Hero Points badge
  Then I should see a history modal/dropdown
  And history should show recent 10 awards
  And each entry should show: points, reason, countdown name, time ago

Scenario: Streak indicator display
  Given I have a streak of 4 on-time completions
  When I view the dashboard
  Then I should see flame icon with "4"
  And text showing "(2 to bonus)"
```

---

### Scenario 6: Harvest Integration

```gherkin
Feature: Harvest Points Display

Scenario: Points shown during harvest animation
  Given I complete countdown "Big Project" early
  When the harvest animation plays (plant turns to fruit)
  Then "+1 Hero Point" should float upward during animation
  And animation should be satisfying and visible

Scenario: Streak bonus highlighted during harvest
  Given I complete 3rd consecutive on-time countdown
  When the harvest animation plays
  Then "+1" should appear first
  And "+2 Streak Bonus!" should appear after (larger, different color)
```

---

## Edge Cases

### Edge Case 1: Concurrent Completions

```gherkin
Scenario: Two completions at nearly the same time
  Given I complete two countdowns in quick succession (within 1 second)
  When both completions process
  Then both should receive correct points
  And streak should increment correctly (not skip)
  And total should be sum of both awards
```

### Edge Case 2: Very Long Streak

```gherkin
Scenario: User maintains streak of 100+
  Given I have streak of 99
  When I complete 100th countdown on time
  Then streak should show "100"
  And streak bonus should be awarded (100 is divisible by 3? No, 99 is)
  And system should handle large streak numbers
```

### Edge Case 3: No Points for Deleted Countdown

```gherkin
Scenario: Countdown deleted after completion
  Given I completed countdown "Deleted Task" and received 1 point
  When the countdown is later deleted
  Then my points should NOT be affected
  And history entry should show countdown name (denormalized)
  And countdownId reference should be null
```

---

## API Response Examples

### Total Points Response
```json
{
  "total": 47
}
```

### History Response
```json
{
  "history": [
    {
      "id": "clx123abc",
      "points": 2,
      "reason": "streak_bonus",
      "countdownTitle": "Project Launch",
      "createdAt": "2024-12-06T10:30:00Z"
    },
    {
      "id": "clx123abd",
      "points": 1,
      "reason": "early_completion",
      "countdownTitle": "Project Launch",
      "createdAt": "2024-12-06T10:30:00Z"
    }
  ],
  "hasMore": true
}
```

### Streak Response
```json
{
  "currentStreak": 5,
  "longestStreak": 12,
  "nextBonusAt": 1,
  "totalOnTime": 47
}
```

---

## Performance Criteria

| Metric | Target |
|--------|--------|
| Points lookup | < 50ms |
| Award transaction | < 200ms |
| History query (10 items) | < 100ms |
| UI badge update | < 100ms |

---

## Definition of Done

- [ ] All scenarios pass
- [ ] Performance targets met
- [ ] No negative points possible
- [ ] Streak calculates correctly
- [ ] First completion bonus works once
- [ ] UI displays update in real-time
- [ ] History accessible
- [ ] Animation polished
