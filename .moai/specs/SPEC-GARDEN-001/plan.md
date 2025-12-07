# SPEC-GARDEN-001: Implementation Plan

## Overview

Implementation plan for the Living Garden UI system with seasonal themes, plant visualizations, and harvest animations.

## Technology Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Animation | Framer Motion | 11.x |
| Graphics | SVG + CSS | N/A |
| Particles | tsParticles | 3.x |
| State | Zustand | 4.x |
| Styling | Tailwind CSS | 3.4+ |

## Implementation Phases

### Phase 1: Plant State System

**Duration**: Day 1-2

**Tasks**:
1. Create plant state calculator
2. Define health states and thresholds
3. Create color mapping system
4. Build animation class generator

**Files**:
```
packages/garden/src/
├── state/
│   ├── plant-state.ts
│   └── season-detector.ts
├── types.ts
└── index.ts
```

**Implementation**:
```typescript
// packages/garden/src/state/plant-state.ts
import type { Countdown } from '@zhero/database';

export type PlantStateType = 'seed' | 'sprout' | 'growing' | 'blooming' | 'wilting';

export interface PlantState {
  type: PlantStateType;
  healthPercentage: number;
  color: string;
  animationClass: string;
  isOverdue: boolean;
}

const STATE_COLORS = {
  seed: '#a3e635',
  sprout: '#4ade80',
  growing: '#22c55e',
  blooming: '#fbbf24',
  wilting: '#ef4444',
};

const STATE_ANIMATIONS = {
  seed: 'animate-emerge',
  sprout: 'animate-sway-gentle',
  growing: 'animate-sway-confident',
  blooming: 'animate-sway-urgent',
  wilting: 'animate-droop',
};

export function calculatePlantState(countdown: Countdown): PlantState {
  const now = new Date();
  const target = new Date(countdown.targetDate);
  const created = new Date(countdown.createdAt);

  const totalDuration = target.getTime() - created.getTime();
  const remaining = target.getTime() - now.getTime();
  const elapsed = now.getTime() - created.getTime();

  // Check if overdue
  if (remaining <= 0) {
    return {
      type: 'wilting',
      healthPercentage: 0,
      color: STATE_COLORS.wilting,
      animationClass: STATE_ANIMATIONS.wilting,
      isOverdue: true,
    };
  }

  const healthPercentage = Math.round((remaining / totalDuration) * 100);
  const hoursRemaining = remaining / (1000 * 60 * 60);
  const hoursSinceCreation = elapsed / (1000 * 60 * 60);

  // Determine state based on time
  let type: PlantStateType;

  if (hoursSinceCreation < 1) {
    type = 'seed';
  } else if (hoursRemaining > 120) {
    // > 5 days
    type = 'sprout';
  } else if (hoursRemaining > 24) {
    // 1-5 days
    type = 'growing';
  } else {
    // < 24 hours
    type = 'blooming';
  }

  return {
    type,
    healthPercentage,
    color: STATE_COLORS[type],
    animationClass: STATE_ANIMATIONS[type],
    isOverdue: false,
  };
}
```

**Season Detector**:
```typescript
// packages/garden/src/state/season-detector.ts
export type Season = 'spring' | 'summer' | 'fall' | 'winter';
export type Hemisphere = 'north' | 'south';

interface SeasonConfig {
  season: Season;
  plantType: string;
  plantEmoji: string;
  harvestItem: string;
  bgGradient: string;
  weatherType: 'sunny' | 'cloudy' | 'rainy' | 'snowy';
}

const SEASON_CONFIGS: Record<Season, SeasonConfig> = {
  spring: {
    season: 'spring',
    plantType: 'cherry-blossom',
    plantEmoji: '🌸',
    harvestItem: 'cherry',
    bgGradient: 'from-green-200 to-green-400',
    weatherType: 'rainy',
  },
  summer: {
    season: 'summer',
    plantType: 'sunflower',
    plantEmoji: '🌻',
    harvestItem: 'fruit',
    bgGradient: 'from-yellow-200 to-green-400',
    weatherType: 'sunny',
  },
  fall: {
    season: 'fall',
    plantType: 'maple',
    plantEmoji: '🍁',
    harvestItem: 'pumpkin',
    bgGradient: 'from-orange-300 to-amber-500',
    weatherType: 'cloudy',
  },
  winter: {
    season: 'winter',
    plantType: 'evergreen',
    plantEmoji: '🌲',
    harvestItem: 'gift',
    bgGradient: 'from-slate-200 to-slate-400',
    weatherType: 'snowy',
  },
};

export function getCurrentSeason(hemisphere: Hemisphere = 'north'): SeasonConfig {
  const month = new Date().getMonth(); // 0-11

  let season: Season;

  // Northern Hemisphere seasons
  if (month >= 2 && month <= 4) season = 'spring';      // Mar-May
  else if (month >= 5 && month <= 7) season = 'summer'; // Jun-Aug
  else if (month >= 8 && month <= 10) season = 'fall';  // Sep-Nov
  else season = 'winter';                                // Dec-Feb

  // Invert for Southern Hemisphere
  if (hemisphere === 'south') {
    const invert: Record<Season, Season> = {
      spring: 'fall',
      summer: 'winter',
      fall: 'spring',
      winter: 'summer',
    };
    season = invert[season];
  }

  return SEASON_CONFIGS[season];
}
```

---

### Phase 2: Plant SVG Components

**Duration**: Day 2-3

**Tasks**:
1. Create base plant SVG component
2. Create seasonal plant variants
3. Add animation definitions
4. Implement color/state overlays

**Files**:
```
apps/web/src/components/garden/plants/
├── base-plant.tsx
├── spring-plant.tsx
├── summer-plant.tsx
├── fall-plant.tsx
├── winter-plant.tsx
└── index.ts
```

**Base Plant Component**:
```typescript
// apps/web/src/components/garden/plants/base-plant.tsx
'use client';

import { motion } from 'framer-motion';
import type { PlantState } from '@zhero/garden';

interface BasePlantProps {
  state: PlantState;
  size: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-16 h-24',
  md: 'w-24 h-36',
  lg: 'w-36 h-48',
};

const swayVariants = {
  gentle: {
    rotate: [-2, 2, -2],
    transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
  },
  confident: {
    rotate: [-3, 3, -3],
    transition: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
  },
  urgent: {
    rotate: [-4, 4, -4],
    transition: { duration: 1, repeat: Infinity, ease: 'easeInOut' },
  },
  droop: {
    rotate: [0, 15],
    y: [0, 5],
    transition: { duration: 2, repeat: Infinity, repeatType: 'reverse' },
  },
};

export function BasePlant({ state, size, className }: BasePlantProps) {
  const animationVariant = state.type === 'wilting' ? 'droop' :
    state.type === 'blooming' ? 'urgent' :
    state.type === 'growing' ? 'confident' : 'gentle';

  return (
    <motion.div
      className={`${sizeClasses[size]} ${className}`}
      animate={animationVariant}
      variants={swayVariants}
      style={{ transformOrigin: 'bottom center' }}
    >
      {/* SVG plant content goes here - varies by season */}
      <svg viewBox="0 0 100 150" className="w-full h-full">
        {/* Stem */}
        <path
          d="M50 150 Q50 100 50 50"
          stroke={state.color}
          strokeWidth="4"
          fill="none"
        />
        {/* Leaves - simplified, real implementation would be more detailed */}
        <ellipse
          cx="50"
          cy="40"
          rx="25"
          ry="35"
          fill={state.color}
          opacity={state.isOverdue ? 0.5 : 1}
        />
      </svg>
    </motion.div>
  );
}
```

---

### Phase 3: Garden Layout Component

**Duration**: Day 3-4

**Tasks**:
1. Create Garden container component
2. Implement featured plant slot
3. Build responsive grid layout
4. Add depth/parallax effect

**Files**:
```
apps/web/src/components/garden/
├── garden.tsx
├── garden-background.tsx
├── plant-card.tsx
├── featured-slot.tsx
└── index.ts
```

**Garden Component**:
```typescript
// apps/web/src/components/garden/garden.tsx
'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import { GardenBackground } from './garden-background';
import { PlantCard } from './plant-card';
import { FeaturedSlot } from './featured-slot';
import { calculatePlantState, getCurrentSeason } from '@zhero/garden';
import type { Countdown } from '@zhero/database';

interface GardenProps {
  countdowns: Countdown[];
  pinnedId?: string;
  onPlantClick: (id: string) => void;
  onHarvest: (id: string) => void;
}

export function Garden({
  countdowns,
  pinnedId,
  onPlantClick,
  onHarvest,
}: GardenProps) {
  const { theme } = useTheme();
  const isNight = theme === 'dark';
  const season = getCurrentSeason();

  const { featured, others } = useMemo(() => {
    const active = countdowns.filter(c => !c.isCompleted && !c.isArchived);
    const featured = pinnedId
      ? active.find(c => c.id === pinnedId)
      : active[0];
    const others = active.filter(c => c.id !== featured?.id);
    return { featured, others };
  }, [countdowns, pinnedId]);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <GardenBackground season={season} isNight={isNight} />

      <div className="relative z-10 p-6">
        {/* Featured Plant */}
        {featured && (
          <FeaturedSlot
            countdown={featured}
            state={calculatePlantState(featured)}
            season={season}
            isNight={isNight}
            onClick={() => onPlantClick(featured.id)}
            onHarvest={() => onHarvest(featured.id)}
          />
        )}

        {/* Other Plants Grid */}
        <motion.div
          className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          layout
        >
          {others.map((countdown, index) => (
            <PlantCard
              key={countdown.id}
              countdown={countdown}
              state={calculatePlantState(countdown)}
              season={season}
              isNight={isNight}
              onClick={() => onPlantClick(countdown.id)}
              onHarvest={() => onHarvest(countdown.id)}
              delay={index * 0.05}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
}
```

---

### Phase 4: Weather Effects

**Duration**: Day 4

**Tasks**:
1. Create weather particle system
2. Implement sunny/cloudy/rainy/snowy effects
3. Add storm escalation based on overdue count
4. Optimize for performance

**Files**:
```
apps/web/src/components/garden/weather/
├── weather-system.tsx
├── particles-config.ts
├── sunny.tsx
├── rain.tsx
├── snow.tsx
└── storm.tsx
```

**Weather System**:
```typescript
// apps/web/src/components/garden/weather/weather-system.tsx
'use client';

import { useMemo } from 'react';
import Particles from 'react-tsparticles';
import { loadSlim } from 'tsparticles-slim';
import type { Season } from '@zhero/garden';

interface WeatherSystemProps {
  season: Season;
  overdueCount: number;
  isNight: boolean;
}

export function WeatherSystem({
  season,
  overdueCount,
  isNight,
}: WeatherSystemProps) {
  const weatherType = useMemo(() => {
    if (overdueCount >= 4) return 'thunderstorm';
    if (overdueCount >= 2) return 'storm';
    if (overdueCount >= 1) return 'cloudy';

    // Default by season
    if (season === 'winter') return 'snow';
    if (season === 'spring') return 'light-rain';
    return 'sunny';
  }, [season, overdueCount]);

  const particleConfig = getParticleConfig(weatherType, isNight);

  return (
    <Particles
      id="weather-particles"
      options={particleConfig}
      init={async (engine) => await loadSlim(engine)}
      className="absolute inset-0 pointer-events-none"
    />
  );
}
```

---

### Phase 5: Night Garden Theme

**Duration**: Day 5

**Tasks**:
1. Create night sky background with stars
2. Add bioluminescent plant glow
3. Implement firefly particle effect
4. Handle theme transitions

**Implementation**:
```typescript
// apps/web/src/components/garden/night/night-sky.tsx
'use client';

import { motion } from 'framer-motion';

export function NightSky() {
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-slate-900 to-slate-800">
      {/* Stars */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage: `
            radial-gradient(1px 1px at 20px 30px, white, transparent),
            radial-gradient(1px 1px at 40px 70px, white, transparent),
            radial-gradient(1px 1px at 50px 160px, white, transparent),
            radial-gradient(2px 2px at 90px 40px, white, transparent),
            radial-gradient(1px 1px at 130px 80px, white, transparent)
          `,
          backgroundSize: '200px 200px',
        }}
      />

      {/* Moon */}
      <motion.div
        className="absolute top-10 right-10 w-16 h-16 rounded-full bg-slate-200 shadow-lg"
        animate={{
          boxShadow: [
            '0 0 20px 10px rgba(226, 232, 240, 0.3)',
            '0 0 30px 15px rgba(226, 232, 240, 0.4)',
            '0 0 20px 10px rgba(226, 232, 240, 0.3)',
          ],
        }}
        transition={{ duration: 4, repeat: Infinity }}
      />
    </div>
  );
}

// Fireflies
export function Fireflies() {
  const fireflies = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    initialX: Math.random() * 100,
    initialY: Math.random() * 100,
  }));

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {fireflies.map((fly) => (
        <motion.div
          key={fly.id}
          className="absolute w-2 h-2 rounded-full bg-yellow-200"
          initial={{
            x: `${fly.initialX}%`,
            y: `${fly.initialY}%`,
            opacity: 0,
          }}
          animate={{
            x: [
              `${fly.initialX}%`,
              `${fly.initialX + (Math.random() - 0.5) * 20}%`,
              `${fly.initialX}%`,
            ],
            y: [
              `${fly.initialY}%`,
              `${fly.initialY + (Math.random() - 0.5) * 20}%`,
              `${fly.initialY}%`,
            ],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 3,
          }}
          style={{
            boxShadow: '0 0 8px 4px rgba(254, 240, 138, 0.6)',
          }}
        />
      ))}
    </div>
  );
}
```

---

### Phase 6: Harvest Animation

**Duration**: Day 5-6

**Tasks**:
1. Create golden glow effect
2. Animate plant-to-fruit transformation
3. Add sparkle/confetti burst
4. Show Hero Points earned

**Files**:
```
apps/web/src/components/garden/harvest/
├── harvest-animation.tsx
├── fruit-reveal.tsx
├── sparkles.tsx
└── points-display.tsx
```

---

### Phase 7: Testing & Optimization

**Duration**: Day 6-7

**Tasks**:
1. Performance testing with 50+ plants
2. Animation frame rate testing
3. Accessibility audit
4. Reduced motion testing
5. Cross-browser testing

---

## Environment Variables

```env
# Optional: Override season for testing
NEXT_PUBLIC_SEASON_OVERRIDE=spring

# Optional: Force hemisphere
NEXT_PUBLIC_HEMISPHERE=north
```

---

## Assets Required

| Asset | Format | Variants |
|-------|--------|----------|
| Plant SVGs | SVG | 4 seasons x 5 states |
| Harvest items | SVG | 4 seasons |
| Weather particles | PNG | Rain, snow, leaves |
| Star pattern | SVG | 1 |
| Moon phases | SVG | 8 phases (nice-to-have) |

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| SVG complexity | High | Use simplified shapes, optimize paths |
| Animation performance | High | GPU acceleration, visibility detection |
| Asset loading | Medium | Lazy load, preload critical assets |
| Theme switching lag | Medium | CSS transitions, preload both themes |

---

## Definition of Done

- [ ] Plant states reflect countdown status
- [ ] All 4 seasons implemented
- [ ] Night Garden mode works
- [ ] Harvest animation complete
- [ ] Weather effects working
- [ ] Performance: 60fps with 50 plants
- [ ] Accessibility: ARIA labels, reduced motion
- [ ] Responsive: mobile to desktop
