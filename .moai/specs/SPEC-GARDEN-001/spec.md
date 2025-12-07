# SPEC-GARDEN-001: Garden UI System (Living Garden Theme)

---
id: SPEC-GARDEN-001
version: 1.0.0
status: draft
created: 2024-12-06
updated: 2024-12-06
author: Alfred SuperAgent
priority: P0
---

## HISTORY

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2024-12-06 | Alfred SuperAgent | Initial specification |

---

## Overview

This specification defines the "Living Garden" UI theme for Zhero - a unique visual system where countdowns are represented as plants that grow, wilt, or bear fruit based on task status. The garden changes with real-world seasons for an immersive experience.

## Context

The Living Garden theme differentiates Zhero from typical countdown apps:
- Each countdown is a **plant** in the user's garden
- Plants have **health states** reflecting countdown status
- **Seasons** change based on real-world time
- **Weather effects** indicate urgency
- Completed tasks **transform into fruit** (harvest)
- **Night Garden** mode for dark theme

## Dependencies

- **SPEC-COUNTDOWN-001**: Provides countdown data for plant state calculation
- **SPEC-TIMER-001**: Timer state drives plant health
- **SPEC-HERO-001**: Harvest triggers Hero Points

---

## Functional Requirements

### FR-1: Plant Visualization (MUST)

**FR-1.1**: Each countdown SHALL be represented as a plant with:
- Stem/trunk
- Leaves (varying based on health)
- Color (health indicator)
- Animation state (swaying, drooping, wilting)

**FR-1.2**: Plant types SHALL vary based on season (see FR-3).

**FR-1.3**: Plants SHALL have 5 distinct health states:
```
1. Seed (just created, < 1 hour old)
2. Sprout (growing, > 5 days remaining)
3. Growing (healthy, 1-5 days remaining)
4. Blooming (warning, < 24 hours remaining)
5. Wilting (danger, T+ overdue state)
```

**FR-1.4**: Plant health state SHALL be calculated from:
```
state = calculatePlantState(timeRemaining, totalDuration, isOverdue)
```

### FR-2: Health State Visualization (MUST)

**FR-2.1**: **Seed State** (countdown just created):
- Small mound of soil with tiny sprout
- Subtle emergence animation
- Hopeful/new visual tone

**FR-2.2**: **Sprout State** (> 5 days remaining):
- Small plant with 2-3 leaves
- Gentle swaying animation
- Bright green color

**FR-2.3**: **Growing State** (1-5 days remaining):
- Medium plant with full leaves
- Confident swaying animation
- Rich green color
- Perhaps a bud forming

**FR-2.4**: **Blooming State** (< 24 hours remaining):
- Full-sized plant with flower/bud open
- Urgent but beautiful state
- Yellow/orange tint to indicate warning
- Slightly faster animation

**FR-2.5**: **Wilting State** (T+ overdue):
- Plant drooping downward
- Brown/red color gradient
- Slow, sad animation
- Leaves falling occasionally

### FR-3: Seasonal Themes (MUST)

**FR-3.1**: The system SHALL detect real-world season based on user's hemisphere:
```
Northern Hemisphere:
  Spring: March 20 - June 20
  Summer: June 21 - September 21
  Fall: September 22 - December 20
  Winter: December 21 - March 19

Southern Hemisphere: Inverted
```

**FR-3.2**: **Spring Theme**:
- Plant type: Cherry blossom / Tulips
- Background: Light green meadow
- Weather effects: Light rain occasionally, sunshine
- Color palette: Pink, light green, soft yellow

**FR-3.3**: **Summer Theme**:
- Plant type: Sunflowers / Tropical flowers
- Background: Bright sunny field
- Weather effects: Sunshine, occasional butterfly
- Color palette: Bright yellow, orange, blue sky

**FR-3.4**: **Fall/Autumn Theme**:
- Plant type: Maple trees / Harvest plants
- Background: Orange/brown toned field
- Weather effects: Falling leaves, gentle breeze
- Color palette: Orange, red, brown, gold

**FR-3.5**: **Winter Theme**:
- Plant type: Evergreen / Winter flowers
- Background: Snowy landscape
- Weather effects: Snowflakes falling
- Color palette: White, silver, deep green, ice blue

### FR-4: Weather Effects (SHOULD)

**FR-4.1**: Weather SHALL reflect collective countdown state:
- All healthy: Sunny with occasional clouds
- Some warning: Cloudy
- Any overdue: Stormy with rain/snow

**FR-4.2**: Weather effects SHALL be subtle background animations:
- Clouds drifting
- Rain droplets (when applicable)
- Snowflakes falling (winter)
- Sun rays shining through

**FR-4.3**: WHERE user has multiple overdue countdowns, weather SHALL intensify:
- 1 overdue: Light storm
- 2-3 overdue: Heavy storm
- 4+ overdue: Dramatic thunderstorm (without sound)

### FR-5: Color State System (MUST)

**FR-5.1**: Plants SHALL use color gradient based on health:
```css
--plant-healthy: #22c55e (green)
--plant-growing: #16a34a (darker green)
--plant-warning: #eab308 (yellow)
--plant-danger-start: #f97316 (orange)
--plant-danger-end: #ef4444 (red)
--plant-wilting: #78350f (brown)
```

**FR-5.2**: Color transitions SHALL be animated smoothly over 1 second.

**FR-5.3**: Animation state SHALL change with color:
- Healthy: Gentle sway (2s cycle)
- Warning: Faster sway (1s cycle)
- Danger: Drooping + slight shake (0.5s cycle)

### FR-6: Harvest Animation (MUST)

**FR-6.1**: WHEN countdown is completed, the plant SHALL:
1. Glow golden (0.5s)
2. Transform into fruit/harvest item (1s animation)
3. Float upward with sparkles (0.5s)
4. Disappear or move to completed section

**FR-6.2**: Harvest item SHALL match the season:
- Spring: Cherry / Flower
- Summer: Fruit (apple, orange)
- Fall: Pumpkin / Acorn
- Winter: Ornament / Gift box

**FR-6.3**: The system SHALL display Hero Points earned during harvest:
```
+1 Hero Point (early completion)
+0 Hero Points (late completion)
```

### FR-7: Night Garden Mode (MUST)

**FR-7.1**: WHERE user enables dark mode, the garden SHALL transform to Night Garden:
- Dark sky background with stars
- Plants have bioluminescent glow
- Fireflies floating (subtle animation)
- Moon visible (phase matches real moon phase - NICE TO HAVE)

**FR-7.2**: Night Garden colors:
```css
--night-bg: #0f172a (dark blue)
--night-plant: #86efac (glowing green)
--night-accent: #fef08a (firefly yellow)
--night-moon: #e2e8f0 (silver)
```

**FR-7.3**: Plant health states SHALL remain visible in Night Garden:
- Healthy: Bright glow
- Warning: Yellow glow
- Danger: Red/orange glow (pulsing)

### FR-8: Garden Layout (MUST)

**FR-8.1**: Dashboard SHALL display garden as:
- Featured plant (pinned countdown) - larger, center position
- Other plants arranged around featured
- Responsive grid layout

**FR-8.2**: Plant size SHALL reflect:
- Pinned/Featured: Large (takes prominent space)
- Normal: Medium
- Completed (in garden view): Small/faded

**FR-8.3**: Plants SHALL have depth effect:
- Featured in front (higher z-index)
- Others slightly behind
- Parallax scrolling effect on large gardens

### FR-9: Animation Performance (MUST)

**FR-9.1**: All animations SHALL use CSS transforms and opacity only (GPU accelerated).

**FR-9.2**: Animation frames SHALL target 60fps.

**FR-9.3**: WHERE user has 20+ plants, the system SHALL:
- Reduce animation complexity for non-visible plants
- Use IntersectionObserver for visibility detection
- Batch animations efficiently

**FR-9.4**: WHERE user prefers reduced motion, animations SHALL be:
- Disabled entirely OR
- Reduced to simple fade transitions

---

## Non-Functional Requirements

### NFR-1: Performance (MUST)

**NFR-1.1**: Garden with 50 plants SHALL maintain 60fps.

**NFR-1.2**: Initial render SHALL complete within 500ms.

**NFR-1.3**: Weather effects SHALL use minimal CPU (< 5%).

### NFR-2: Responsiveness (MUST)

**NFR-2.1**: Garden SHALL be fully functional on:
- Desktop (1920x1080+)
- Tablet (768px-1024px)
- Mobile (320px-767px)

**NFR-2.2**: Touch interactions SHALL work smoothly on mobile.

### NFR-3: Accessibility (SHOULD)

**NFR-3.1**: All plant states SHALL have non-visual indicators (ARIA labels).

**NFR-3.2**: Color-blind friendly mode SHOULD be available.

**NFR-3.3**: Animation timing SHOULD respect prefers-reduced-motion.

---

## Interface Requirements

### Plant State Calculator

```typescript
interface PlantState {
  type: 'seed' | 'sprout' | 'growing' | 'blooming' | 'wilting';
  healthPercentage: number; // 0-100
  color: string;
  animationClass: string;
}

function calculatePlantState(countdown: Countdown): PlantState;
```

### Season Detector

```typescript
type Season = 'spring' | 'summer' | 'fall' | 'winter';

interface SeasonInfo {
  season: Season;
  plantType: string;
  colorPalette: string[];
  weatherType: string;
}

function getCurrentSeason(hemisphere: 'north' | 'south'): SeasonInfo;
```

### Garden Component Props

```typescript
interface GardenProps {
  countdowns: Countdown[];
  pinnedId?: string;
  theme: 'day' | 'night';
  season?: Season; // override auto-detection
  onHarvest: (id: string) => void;
  onPlantClick: (id: string) => void;
}

interface PlantProps {
  countdown: Countdown;
  state: PlantState;
  size: 'sm' | 'md' | 'lg';
  isFeatured: boolean;
  season: Season;
  onClick: () => void;
}
```

### CSS Variables

```css
:root {
  /* Day Theme */
  --garden-bg-spring: linear-gradient(to bottom, #86efac, #4ade80);
  --garden-bg-summer: linear-gradient(to bottom, #fef08a, #a3e635);
  --garden-bg-fall: linear-gradient(to bottom, #fb923c, #f97316);
  --garden-bg-winter: linear-gradient(to bottom, #e2e8f0, #cbd5e1);

  /* Night Theme */
  --garden-night-bg: linear-gradient(to bottom, #0f172a, #1e293b);
  --garden-night-stars: url('/stars.svg');

  /* Plant Colors */
  --plant-seed: #a3e635;
  --plant-sprout: #4ade80;
  --plant-growing: #22c55e;
  --plant-blooming: #fbbf24;
  --plant-wilting: #ef4444;

  /* Animation */
  --sway-duration: 2s;
  --sway-distance: 5deg;
}
```

---

## Design Constraints

### DC-1: Technology

- Use Framer Motion for plant animations
- SVG for plant illustrations (scalable)
- CSS for weather effects (performance)
- Canvas for particle effects (fireflies, confetti)

### DC-2: Asset Requirements

- Plant SVGs for each season (4 sets)
- Fruit/harvest item SVGs for each season
- Weather particle sprites
- Night sky background with stars

### DC-3: Animation Budget

- Max 5 concurrent complex animations
- Simple sway on all visible plants
- Complex animations (harvest) one at a time

---

## Acceptance Criteria

### AC-1: Plant State Reflects Countdown

**GIVEN** a countdown created 5 days ago with target 10 days from now
**WHEN** the garden renders
**THEN** the plant should be in "Growing" state (rich green, confident sway)
**AND** the plant should match current season type

### AC-2: Seasonal Theme

**GIVEN** current date is July 15 (Northern Hemisphere summer)
**WHEN** user views their garden
**THEN** background should be bright sunny field
**AND** plants should be sunflowers/tropical style
**AND** weather should show sunshine/butterflies

### AC-3: Night Garden Mode

**GIVEN** user enables dark mode
**WHEN** garden renders
**THEN** background should be dark starry sky
**AND** plants should have bioluminescent glow
**AND** fireflies should float across the screen

### AC-4: Harvest Animation

**GIVEN** user completes countdown "Project Launch"
**WHEN** completion is confirmed
**THEN** plant should glow golden
**AND** transform into seasonal fruit
**AND** float upward with sparkles
**AND** Hero Points should display

### AC-5: Wilting State for Overdue

**GIVEN** a countdown is 2 days overdue (T+ state)
**WHEN** garden renders
**THEN** plant should be drooping/wilting
**AND** color should be brown/red
**AND** weather should show storm effects

---

## Out of Scope

- Interactive plant care (watering, etc.) - Phase 3
- Custom plant skins - Phase 2 Premium
- Plant sharing between users - Phase 2
- AR garden view - Future

---

## Visual Reference

### Plant State Progression
```
Seed → Sprout → Growing → Blooming → [Harvest or Wilting]
  🌱      🌿        🌳         🌸           🍎 / 🥀
```

### Seasonal Plant Types
```
Spring: 🌸 Cherry Blossom / 🌷 Tulip
Summer: 🌻 Sunflower / 🌺 Hibiscus
Fall:   🍁 Maple / 🎃 Pumpkin Plant
Winter: 🌲 Evergreen / ❄️ Winter Rose
```

---

## References

- [Framer Motion Documentation](https://www.framer.com/motion/)
- [SVG Animation Guide](https://css-tricks.com/guide-svg-animations-smil/)
- [CSS Perspective and 3D](https://developer.mozilla.org/en-US/docs/Web/CSS/perspective)
