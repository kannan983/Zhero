/**
 * Plant State Calculator for Living Garden UI System
 * SPEC-GARDEN-001
 *
 * Calculates plant health state based on countdown status
 * Maps countdown time remaining to visual plant growth states
 */

import type { TimeLeft } from '@/hooks/use-countdown';

/**
 * Plant visual states representing growth/health
 */
export type PlantStateType = 'seed' | 'sprout' | 'growing' | 'blooming' | 'wilting';

/**
 * Plant state with visual properties
 */
export interface PlantState {
  /** Current plant state type */
  type: PlantStateType;
  /** Health percentage from 0-100 */
  healthPercentage: number;
  /** CSS color for the plant */
  color: string;
  /** CSS animation class name */
  animationClass: string;
  /** Human-readable state label */
  label: string;
  /** Description of the plant state */
  description: string;
}

/**
 * Countdown data structure for plant state calculation
 */
export interface CountdownForPlant {
  id: string;
  title: string;
  targetDate: Date;
  createdAt: Date;
  isCompleted: boolean;
  isPinned: boolean;
}

/**
 * Time thresholds in milliseconds
 */
const MS_PER_HOUR = 1000 * 60 * 60;
const MS_PER_DAY = MS_PER_HOUR * 24;

/**
 * Plant state thresholds
 */
const SEED_THRESHOLD = MS_PER_HOUR; // < 1 hour old = seed
const SPROUT_THRESHOLD = MS_PER_DAY * 5; // > 5 days remaining = sprout
const GROWING_THRESHOLD = MS_PER_DAY; // 1-5 days remaining = growing
const BLOOMING_THRESHOLD = 0; // < 24 hours = blooming (warning)

/**
 * Plant state colors matching Warm Sunset Design System
 * Colors are warm, organic, and nature-inspired
 */
export const PLANT_COLORS = {
  seed: '#86efac', // nature-300 - fresh, new
  sprout: '#4ade80', // nature-400 - healthy green
  growing: '#22c55e', // nature-500 - vibrant growth
  blooming: '#fb923c', // sunset-400 - warm warning (orange)
  wilting: '#ef4444', // red-500 - danger
} as const;

/**
 * Extended plant colors for visual variety
 */
export const PLANT_ACCENT_COLORS = {
  seed: { primary: '#86efac', secondary: '#d9f99d' }, // soft greens
  sprout: { primary: '#4ade80', secondary: '#a7f3d0' }, // healthy greens
  growing: { primary: '#22c55e', secondary: '#86efac' }, // vibrant greens
  blooming: { primary: '#fb923c', secondary: '#fdba74' }, // warm oranges
  wilting: { primary: '#ef4444', secondary: '#fca5a5' }, // warning reds
} as const;

/**
 * Animation classes for each plant state
 */
export const PLANT_ANIMATIONS = {
  seed: 'animate-plant-seed',
  sprout: 'animate-plant-sprout',
  growing: 'animate-plant-sway',
  blooming: 'animate-plant-pulse',
  wilting: 'animate-plant-wilt',
} as const;

/**
 * Plant state labels
 */
const PLANT_LABELS: Record<PlantStateType, string> = {
  seed: 'Seed',
  sprout: 'Sprout',
  growing: 'Growing',
  blooming: 'Blooming',
  wilting: 'Wilting',
};

/**
 * Plant state descriptions
 */
const PLANT_DESCRIPTIONS: Record<PlantStateType, string> = {
  seed: 'Just planted - nurturing required',
  sprout: 'Growing strong - plenty of time',
  growing: 'Healthy growth - on track',
  blooming: 'Needs attention - deadline approaching',
  wilting: 'Overdue - immediate action needed',
};

/**
 * Calculate plant age in milliseconds
 */
function getPlantAge(createdAt: Date): number {
  return Date.now() - new Date(createdAt).getTime();
}

/**
 * Calculate health percentage based on remaining time and state
 */
function calculateHealthPercentage(
  remainingMs: number,
  totalDurationMs: number,
  stateType: PlantStateType
): number {
  if (stateType === 'wilting') {
    // Overdue: health decreases based on how overdue
    const overdueMs = Math.abs(remainingMs);
    const overdueRatio = overdueMs / totalDurationMs;
    // Health goes from 100 to 0 over the same duration as original countdown
    return Math.max(0, Math.round(100 - overdueRatio * 100));
  }

  if (totalDurationMs <= 0) {
    return 100;
  }

  // Normal: health based on percentage of time used
  const percentage = (remainingMs / totalDurationMs) * 100;
  return Math.max(0, Math.min(100, Math.round(percentage)));
}

/**
 * Determine plant state type from countdown data
 */
function determinePlantStateType(
  countdown: CountdownForPlant,
  timeLeft: TimeLeft
): PlantStateType {
  const plantAge = getPlantAge(countdown.createdAt);

  // Check if expired first (T+ state)
  if (timeLeft.isExpired) {
    return 'wilting';
  }

  // Check if newly created (< 1 hour old)
  if (plantAge < SEED_THRESHOLD) {
    return 'seed';
  }

  // Check remaining time thresholds
  const remainingMs = timeLeft.total;

  if (remainingMs > SPROUT_THRESHOLD) {
    return 'sprout';
  }

  if (remainingMs > GROWING_THRESHOLD) {
    return 'growing';
  }

  // Less than 24 hours remaining
  return 'blooming';
}

/**
 * Calculate complete plant state from countdown and time remaining
 *
 * @param countdown - The countdown data
 * @param timeLeft - The calculated time remaining (from useCountdown hook)
 * @returns Complete plant state with visual properties
 *
 * @example
 * ```tsx
 * const timeLeft = useCountdown(countdown.targetDate, countdown.createdAt);
 * const plantState = calculatePlantState(countdown, timeLeft);
 * ```
 */
export function calculatePlantState(
  countdown: CountdownForPlant,
  timeLeft: TimeLeft
): PlantState {
  const stateType = determinePlantStateType(countdown, timeLeft);

  const targetMs = new Date(countdown.targetDate).getTime();
  const createdMs = new Date(countdown.createdAt).getTime();
  const totalDurationMs = targetMs - createdMs;

  const healthPercentage = calculateHealthPercentage(
    timeLeft.total,
    totalDurationMs,
    stateType
  );

  return {
    type: stateType,
    healthPercentage,
    color: PLANT_COLORS[stateType],
    animationClass: PLANT_ANIMATIONS[stateType],
    label: PLANT_LABELS[stateType],
    description: PLANT_DESCRIPTIONS[stateType],
  };
}

/**
 * Get plant state from just dates (without needing full TimeLeft object)
 *
 * @param countdown - The countdown data
 * @returns Complete plant state with visual properties
 */
export function calculatePlantStateFromDates(
  countdown: CountdownForPlant
): PlantState {
  const now = Date.now();
  const targetMs = new Date(countdown.targetDate).getTime();
  const createdMs = new Date(countdown.createdAt).getTime();

  const totalMs = targetMs - now;
  const totalDurationMs = targetMs - createdMs;
  const isExpired = totalMs <= 0;

  // Create a minimal TimeLeft-like object
  const timeLeft: TimeLeft = {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    total: totalMs,
    isExpired,
    percentage: totalDurationMs > 0 ? (totalMs / totalDurationMs) * 100 : 0,
    state: isExpired ? 'danger' : totalMs < MS_PER_DAY ? 'warning' : 'healthy',
  };

  return calculatePlantState(countdown, timeLeft);
}

/**
 * Get all countdowns that are in a specific plant state
 */
export function filterByPlantState(
  countdowns: CountdownForPlant[],
  stateType: PlantStateType
): CountdownForPlant[] {
  return countdowns.filter((countdown) => {
    const state = calculatePlantStateFromDates(countdown);
    return state.type === stateType;
  });
}

/**
 * Get summary of plant states across all countdowns
 */
export interface PlantStateSummary {
  seed: number;
  sprout: number;
  growing: number;
  blooming: number;
  wilting: number;
  total: number;
  healthyCount: number;
  warningCount: number;
  dangerCount: number;
}

/**
 * Calculate summary of plant states for a collection of countdowns
 */
export function getPlantStateSummary(
  countdowns: CountdownForPlant[]
): PlantStateSummary {
  const summary: PlantStateSummary = {
    seed: 0,
    sprout: 0,
    growing: 0,
    blooming: 0,
    wilting: 0,
    total: countdowns.length,
    healthyCount: 0,
    warningCount: 0,
    dangerCount: 0,
  };

  for (const countdown of countdowns) {
    if (countdown.isCompleted) continue;

    const state = calculatePlantStateFromDates(countdown);
    summary[state.type]++;

    if (state.type === 'wilting') {
      summary.dangerCount++;
    } else if (state.type === 'blooming') {
      summary.warningCount++;
    } else {
      summary.healthyCount++;
    }
  }

  return summary;
}

/**
 * Check if a plant needs attention (blooming or wilting)
 */
export function plantNeedsAttention(state: PlantState): boolean {
  return state.type === 'blooming' || state.type === 'wilting';
}

/**
 * Check if a plant is overdue (wilting)
 */
export function plantIsOverdue(state: PlantState): boolean {
  return state.type === 'wilting';
}

/**
 * Get the urgency level for sorting (higher = more urgent)
 */
export function getPlantUrgency(state: PlantState): number {
  const urgencyMap: Record<PlantStateType, number> = {
    wilting: 5,
    blooming: 4,
    growing: 3,
    sprout: 2,
    seed: 1,
  };
  return urgencyMap[state.type];
}
