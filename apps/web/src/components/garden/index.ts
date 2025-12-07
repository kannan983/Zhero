/**
 * Living Garden UI System
 * SPEC-GARDEN-001
 *
 * A visual countdown system where countdowns are represented as plants
 * that grow and change based on time remaining
 */

// Main Garden Components
export { Garden, CompactGarden, GardenPreview, type GardenProps } from './garden';
export {
  GardenLayout,
  MiniGardenLayout,
  GardenRow,
  type GardenLayoutProps,
} from './garden-layout';
export { NightGarden, useNightMode, NightSky, type NightGardenProps } from './night-garden';

// Plant Components
export { Plant, MemoizedPlant, PlantPreview, type PlantProps } from './plant';
export { PlantSeed, type PlantSeedProps } from './plant-seed';
export { PlantSprout, type PlantSproutProps } from './plant-sprout';
export { PlantGrowing, type PlantGrowingProps } from './plant-growing';
export { PlantBlooming, type PlantBloomingProps } from './plant-blooming';
export { PlantWilting, type PlantWiltingProps } from './plant-wilting';

// Seasonal Backgrounds
export {
  SpringBackground,
  SummerBackground,
  FallBackground,
  WinterBackground,
} from './backgrounds';

// Effects
export {
  WeatherEffect,
  RainEffect,
  SnowEffect,
  Fireflies,
  FirefliesCSS,
  Particles,
  SparkleBurst,
} from './effects';

// Harvest & Fruits
export {
  HarvestAnimation,
  useHarvestAnimation,
  BatchHarvestAnimation,
  QuickCelebration,
  type HarvestAnimationProps,
} from './harvest-animation';
export {
  SeasonalFruit,
  CherryFruit,
  AppleFruit,
  PumpkinFruit,
  GiftFruit,
  HeroPointsDisplay,
  type FruitProps,
} from './fruits';
