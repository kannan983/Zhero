# SPEC-GARDEN-001: Acceptance Criteria

## Test Scenarios

### Scenario 1: Plant State Visualization

```gherkin
Feature: Plant States

Scenario: Newly created countdown shows as seed
  Given I create a new countdown "New Project"
  When the garden renders
  Then the plant should appear as a small seed/sprout
  And the plant should have emergence animation
  And the color should be bright green

Scenario: Countdown with 5+ days remaining shows as sprout
  Given I have countdown with target date 10 days from now
  When the garden renders
  Then the plant should be a small plant with 2-3 leaves
  And the plant should have gentle swaying animation
  And the color should be healthy green

Scenario: Countdown with 1-5 days remaining shows as growing
  Given I have countdown with target date 3 days from now
  When the garden renders
  Then the plant should be medium-sized with full leaves
  And the plant should have confident swaying animation
  And the color should be rich green

Scenario: Countdown with less than 24 hours shows as blooming
  Given I have countdown with target date 12 hours from now
  When the garden renders
  Then the plant should have flower/bud visible
  And the animation should be slightly faster (urgent)
  And the color should have yellow/orange tint

Scenario: Overdue countdown shows as wilting
  Given I have countdown that is 2 days overdue (T+)
  When the garden renders
  Then the plant should be drooping downward
  And the color should be brown/red
  And leaves should occasionally fall (animation)
```

---

### Scenario 2: Seasonal Themes

```gherkin
Feature: Seasonal Themes

Scenario: Spring theme displays correctly
  Given current date is April 15 (Northern Hemisphere spring)
  When I view my garden
  Then background should be light green meadow gradient
  And plants should be cherry blossom or tulip style
  And weather may show light rain or sunshine

Scenario: Summer theme displays correctly
  Given current date is July 20 (Northern Hemisphere summer)
  When I view my garden
  Then background should be bright sunny field
  And plants should be sunflower style
  And weather should show sunshine with butterflies

Scenario: Fall theme displays correctly
  Given current date is October 10 (Northern Hemisphere fall)
  When I view my garden
  Then background should be orange/brown toned
  And plants should be maple or harvest style
  And weather should show falling leaves

Scenario: Winter theme displays correctly
  Given current date is January 15 (Northern Hemisphere winter)
  When I view my garden
  Then background should be snowy landscape
  And plants should be evergreen style
  And weather should show snowflakes falling

Scenario: Southern hemisphere has inverted seasons
  Given user's locale indicates Southern Hemisphere
  And current date is July 20
  When I view my garden
  Then theme should be Winter (not Summer)
```

---

### Scenario 3: Night Garden Mode

```gherkin
Feature: Night Garden

Scenario: Night garden activates with dark mode
  Given I enable dark mode in settings
  When the garden renders
  Then background should be dark starry sky
  And moon should be visible with glow effect
  And plants should have bioluminescent glow

Scenario: Fireflies float in night garden
  Given I am in night garden mode
  When I observe the garden for 10 seconds
  Then I should see firefly particles floating
  And fireflies should glow yellow
  And movement should be organic/random

Scenario: Plant health states visible in night mode
  Given I have plants in different health states
  And I am in night garden mode
  When I view the garden
  Then healthy plants should glow bright green
  And warning plants should glow yellow
  And overdue plants should glow red (pulsing)
```

---

### Scenario 4: Harvest Animation

```gherkin
Feature: Harvest Animation

Scenario: Completing countdown triggers harvest
  Given I have healthy countdown "Project Done"
  When I complete the countdown with password
  Then plant should glow golden for 0.5 seconds
  And plant should transform into seasonal fruit
  And fruit should float upward with sparkles
  And Hero Points notification should appear

Scenario: Harvest item matches season
  Given current season is Summer
  When I harvest a completed countdown
  Then the harvest item should be fruit (apple/orange)

Scenario: Harvest shows correct Hero Points
  Given I complete countdown early (before deadline)
  When harvest animation finishes
  Then "+1 Hero Point" should display
  And points should float upward with animation
```

---

### Scenario 5: Weather Effects

```gherkin
Feature: Weather Effects

Scenario: Sunny weather when all countdowns healthy
  Given all my countdowns are on track (not overdue)
  When I view the garden
  Then weather should be sunny
  And sun rays should be visible (subtle animation)

Scenario: Cloudy weather with some warnings
  Given I have some countdowns in warning state (< 24 hours)
  When I view the garden
  Then clouds should appear in background
  And lighting should be slightly dimmer

Scenario: Storm weather with overdue countdowns
  Given I have 2 overdue countdowns
  When I view the garden
  Then storm clouds should appear
  And rain should be falling
  And plants should look more stressed

Scenario: Intense storm with many overdue
  Given I have 4+ overdue countdowns
  When I view the garden
  Then dramatic storm effects should display
  And weather intensity should be maximum
```

---

### Scenario 6: Garden Layout

```gherkin
Feature: Garden Layout

Scenario: Featured plant displays prominently
  Given I have pinned countdown "Important Deadline"
  When I view the garden
  Then "Important Deadline" plant should be larger
  And it should be in the center/prominent position
  And other plants should be arranged around it

Scenario: Responsive grid on mobile
  Given I am viewing on mobile (< 768px)
  When I view the garden
  Then plants should display in 2-column grid
  And touch interactions should work
  And plants should be appropriately sized

Scenario: Responsive grid on desktop
  Given I am viewing on desktop (> 1024px)
  When I view the garden
  Then plants should display in 4-column grid
  And featured plant should be extra prominent
  And depth effect should be visible
```

---

### Scenario 7: Performance

```gherkin
Feature: Performance

Scenario: Garden with many plants maintains performance
  Given I have 50 active countdowns
  When I view the garden
  Then frame rate should be at least 60fps
  And animations should be smooth
  And scrolling should be responsive

Scenario: Hidden plants don't waste resources
  Given I have 50 plants and scroll down
  When plants scroll out of view
  Then their animations should pause
  And CPU usage should decrease
  When I scroll back up
  Then animations should resume with correct state

Scenario: Reduced motion preference respected
  Given user has prefers-reduced-motion enabled
  When I view the garden
  Then complex animations should be disabled
  And only essential transitions should occur
  And plants should still show correct state (via color)
```

---

## Edge Cases

### Edge Case 1: No Countdowns

```gherkin
Scenario: Empty garden state
  Given I have no active countdowns
  When I view the garden
  Then I should see empty garden landscape
  And message "Plant your first countdown" should appear
  And "Create Countdown" button should be visible
```

### Edge Case 2: Season Boundary

```gherkin
Scenario: Theme updates at season change
  Given current date is March 19 (end of Winter)
  And user refreshes at midnight March 20
  When garden renders
  Then theme should be Spring (new season)
  And plants should transition to spring style
```

### Edge Case 3: Theme Switching

```gherkin
Scenario: Smooth transition between day and night
  Given I am in day garden mode
  When I toggle dark mode
  Then transition should animate smoothly (0.5s)
  And plants should gain glow effect gradually
  And fireflies should fade in
```

---

## Accessibility Criteria

| Criteria | Requirement |
|----------|-------------|
| Plant state | ARIA label describing countdown status |
| Color blindness | Icons/shapes indicate state, not just color |
| Motion sensitivity | prefers-reduced-motion disables animations |
| Keyboard nav | Tab through plants, Enter to interact |
| Screen reader | Announces plant name and time remaining |

---

## Performance Criteria

| Metric | Target |
|--------|--------|
| Initial render | < 500ms |
| Frame rate | 60fps |
| Memory (50 plants) | < 100MB |
| Weather particles | < 5% CPU |
| Theme switch | < 300ms |

---

## Definition of Done

- [ ] All plant states render correctly
- [ ] All 4 seasons implemented and correct
- [ ] Night Garden mode complete
- [ ] Harvest animation polished
- [ ] Weather effects working
- [ ] Performance targets met
- [ ] Accessibility verified
- [ ] Mobile responsive
- [ ] Cross-browser tested
