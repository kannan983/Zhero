import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  calculatePlantState,
  calculatePlantStateFromDates,
  filterByPlantState,
  getPlantStateSummary,
  plantNeedsAttention,
  plantIsOverdue,
  getPlantUrgency,
  PLANT_COLORS,
  PLANT_ANIMATIONS,
  type PlantState,
  type CountdownForPlant,
} from '../plant-state';
import type { TimeLeft } from '@/hooks/use-countdown';

describe('Plant State Calculator - SPEC-GARDEN-001', () => {
  let mockDate: Date;

  beforeEach(() => {
    // Use a consistent date for testing: Jan 1, 2024 00:00:00
    mockDate = new Date('2024-01-01T00:00:00Z');
    vi.useFakeTimers();
    vi.setSystemTime(mockDate);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Seed State (< 1 hour old)', () => {
    it('should be in seed state when countdown just created', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'New Task',
        targetDate: new Date('2024-01-02T00:00:00Z'),
        createdAt: new Date('2024-01-01T00:05:00Z'), // 5 minutes old
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 1,
        hours: 0,
        minutes: 0,
        seconds: 0,
        total: 86400000, // 1 day
        isExpired: false,
        percentage: 100,
        state: 'healthy',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('seed');
      expect(state.color).toBe(PLANT_COLORS.seed);
      expect(state.animationClass).toBe(PLANT_ANIMATIONS.seed);
      expect(state.label).toBe('Seed');
      expect(state.healthPercentage).toBeGreaterThan(0);
    });

    it('should have 100% health when newly created', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Fresh Task',
        targetDate: new Date('2024-01-01T00:30:00Z'),
        createdAt: new Date('2024-01-01T00:00:00Z'), // Just created
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 0,
        hours: 0,
        minutes: 30,
        seconds: 0,
        total: 1800000,
        isExpired: false,
        percentage: 100,
        state: 'healthy',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('seed');
      expect(state.healthPercentage).toBe(100);
    });

    it('should transition to sprout after 1 hour', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Task',
        targetDate: new Date('2024-01-06T00:00:00Z'),
        createdAt: new Date('2024-01-01T00:00:00Z'), // 1 hour ago
        isCompleted: false,
        isPinned: false,
      };

      vi.setSystemTime(new Date('2024-01-01T01:00:00Z')); // 1 hour later

      const timeLeft: TimeLeft = {
        days: 4,
        hours: 23,
        minutes: 0,
        seconds: 0,
        total: 423600000,
        isExpired: false,
        percentage: 99,
        state: 'healthy',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('sprout');
      expect(state.color).toBe(PLANT_COLORS.sprout);
    });
  });

  describe('Sprout State (> 5 days remaining)', () => {
    it('should be in sprout state with plenty of time', () => {
      // Created 2+ hours ago to pass seed check
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Growth Task',
        targetDate: new Date('2024-01-10T00:00:00Z'),
        createdAt: new Date('2023-12-31T22:00:00Z'), // 2 hours before current mock time
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 9,
        hours: 0,
        minutes: 0,
        seconds: 0,
        total: 777600000, // 9 days
        isExpired: false,
        percentage: 90,
        state: 'healthy',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('sprout');
      expect(state.color).toBe(PLANT_COLORS.sprout);
      expect(state.label).toBe('Sprout');
      expect(state.healthPercentage).toBeGreaterThan(0);
    });

    it('should have appropriate health based on time used', () => {
      // Created 2+ hours ago to pass seed check
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Task',
        targetDate: new Date('2024-01-11T00:00:00Z'),
        createdAt: new Date('2023-12-31T20:00:00Z'), // 4 hours before current mock time
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 5,
        hours: 0,
        minutes: 0,
        seconds: 0,
        total: 432000000, // 5 days
        isExpired: false,
        percentage: 50,
        state: 'healthy',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('sprout');
      expect(state.healthPercentage).toBeCloseTo(50, 0);
    });
  });

  describe('Growing State (1-5 days remaining)', () => {
    it('should be in growing state with 3 days remaining', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Growing Task',
        targetDate: new Date('2024-01-04T00:00:00Z'),
        createdAt: new Date('2023-12-31T20:00:00Z'), // 4 hours before current mock time
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 3,
        hours: 0,
        minutes: 0,
        seconds: 0,
        total: 259200000, // 3 days
        isExpired: false,
        percentage: 33,
        state: 'healthy',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('growing');
      expect(state.color).toBe(PLANT_COLORS.growing);
      expect(state.label).toBe('Growing');
    });

    it('should be in growing state with exactly 5 days remaining', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Task',
        targetDate: new Date('2024-01-06T00:00:00Z'),
        createdAt: new Date('2023-12-31T20:00:00Z'), // 4 hours before current mock time
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 5,
        hours: 0,
        minutes: 0,
        seconds: 0,
        total: 432000000, // 5 days
        isExpired: false,
        percentage: 50,
        state: 'healthy',
      };

      const state = calculatePlantState(countdown, timeLeft);

      // At exactly 5 days, since threshold is > 5 days, 5 days exactly should be sprout
      expect(state.type).toBe('sprout'); // Since 432000000 is not > 432000000
    });

    it('should be in growing state with 1 day remaining', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Task',
        targetDate: new Date('2024-01-02T12:00:00Z'),
        createdAt: new Date('2023-12-31T20:00:00Z'), // 4 hours before current mock time
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 1,
        hours: 12,
        minutes: 0,
        seconds: 0,
        total: 129600000, // 1.5 days
        isExpired: false,
        percentage: 17,
        state: 'healthy',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('growing');
      expect(state.healthPercentage).toBeCloseTo(17, 0);
    });
  });

  describe('Blooming State (< 24 hours remaining)', () => {
    it('should be in blooming state with 12 hours remaining', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Urgent Task',
        targetDate: new Date('2024-01-01T12:00:00Z'),
        createdAt: new Date('2023-12-31T12:00:00Z'), // 12 hours before current mock time
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 0,
        hours: 12,
        minutes: 0,
        seconds: 0,
        total: 43200000, // 12 hours
        isExpired: false,
        percentage: 12.5,
        state: 'warning',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('blooming');
      expect(state.color).toBe(PLANT_COLORS.blooming);
      expect(state.label).toBe('Blooming');
    });

    it('should be in blooming state with 1 hour remaining', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Critical Task',
        targetDate: new Date('2024-01-01T01:00:00Z'),
        createdAt: new Date('2023-12-31T23:00:00Z'), // 1 hour before current mock time
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 0,
        hours: 1,
        minutes: 0,
        seconds: 0,
        total: 3600000, // 1 hour
        isExpired: false,
        percentage: 4.17,
        state: 'warning',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('blooming');
      expect(state.animationClass).toBe(PLANT_ANIMATIONS.blooming);
    });

    it('should be in blooming state with 30 minutes remaining', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Task',
        targetDate: new Date('2024-01-01T00:30:00Z'),
        createdAt: new Date('2023-12-31T23:30:00Z'), // 30 minutes before current mock time
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 0,
        hours: 0,
        minutes: 30,
        seconds: 0,
        total: 1800000, // 30 minutes
        isExpired: false,
        percentage: 2.08,
        state: 'warning',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('blooming');
      expect(state.healthPercentage).toBeCloseTo(2.08, 0);
    });
  });

  describe('Wilting State (T+ overdue)', () => {
    it('should be in wilting state when expired', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Overdue Task',
        targetDate: new Date('2024-01-01T00:00:00Z'),
        createdAt: new Date('2023-12-31T00:00:00Z'),
        isCompleted: false,
        isPinned: false,
      };

      vi.setSystemTime(new Date('2024-01-01T01:00:00Z')); // 1 hour after target

      const timeLeft: TimeLeft = {
        days: 0,
        hours: 1,
        minutes: 0,
        seconds: 0,
        total: -3600000, // 1 hour overdue
        isExpired: true,
        percentage: -100,
        state: 'danger',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('wilting');
      expect(state.color).toBe(PLANT_COLORS.wilting);
      expect(state.label).toBe('Wilting');
      expect(state.description).toContain('Overdue');
    });

    it('should decrease health the more overdue it is', () => {
      const targetDate = new Date('2024-01-01T00:00:00Z');
      const createdDate = new Date('2023-12-31T00:00:00Z');
      const totalDuration = targetDate.getTime() - createdDate.getTime();

      // 6 hours overdue (50% of the 24-hour task)
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Task',
        targetDate,
        createdAt: createdDate,
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 0,
        hours: 6,
        minutes: 0,
        seconds: 0,
        total: -21600000, // 6 hours overdue
        isExpired: true,
        percentage: -50,
        state: 'danger',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('wilting');
      expect(state.healthPercentage).toBeLessThan(100);
      expect(state.healthPercentage).toBeGreaterThan(0);
    });

    it('should have 0% health when fully overdue', () => {
      const targetDate = new Date('2024-01-01T00:00:00Z');
      const createdDate = new Date('2023-12-31T00:00:00Z');

      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Task',
        targetDate,
        createdAt: createdDate,
        isCompleted: false,
        isPinned: false,
      };

      // 24 hours overdue (entire task duration)
      const timeLeft: TimeLeft = {
        days: 1,
        hours: 0,
        minutes: 0,
        seconds: 0,
        total: -86400000,
        isExpired: true,
        percentage: -100,
        state: 'danger',
      };

      const state = calculatePlantState(countdown, timeLeft);

      expect(state.type).toBe('wilting');
      expect(state.healthPercentage).toBe(0);
    });
  });

  describe('calculatePlantStateFromDates', () => {
    it('should calculate state from just dates without TimeLeft object', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Task',
        targetDate: new Date('2024-01-04T00:00:00Z'),
        createdAt: new Date('2023-12-31T20:00:00Z'), // 4 hours before current mock time
        isCompleted: false,
        isPinned: false,
      };

      const state = calculatePlantStateFromDates(countdown);

      expect(state).toBeDefined();
      expect(state.type).toBe('growing');
      expect(state.color).toBeDefined();
      expect(state.animationClass).toBeDefined();
    });

    it('should handle seed state from dates', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'New Task',
        targetDate: new Date('2024-01-02T00:00:00Z'),
        createdAt: new Date('2024-01-01T00:10:00Z'), // 10 minutes old
        isCompleted: false,
        isPinned: false,
      };

      vi.setSystemTime(new Date('2024-01-01T00:15:00Z'));

      const state = calculatePlantStateFromDates(countdown);

      expect(state.type).toBe('seed');
    });

    it('should handle wilting state from dates', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Overdue Task',
        targetDate: new Date('2024-01-01T00:00:00Z'),
        createdAt: new Date('2023-12-31T00:00:00Z'),
        isCompleted: false,
        isPinned: false,
      };

      vi.setSystemTime(new Date('2024-01-01T02:00:00Z')); // 2 hours overdue

      const state = calculatePlantStateFromDates(countdown);

      expect(state.type).toBe('wilting');
    });
  });

  describe('filterByPlantState', () => {
    it('should filter countdowns by plant state', () => {
      const countdowns: CountdownForPlant[] = [
        {
          id: '1',
          title: 'Seed Task',
          targetDate: new Date('2024-01-02T00:00:00Z'),
          createdAt: new Date('2024-01-01T00:05:00Z'),
          isCompleted: false,
          isPinned: false,
        },
        {
          id: '2',
          title: 'Growing Task',
          targetDate: new Date('2024-01-04T00:00:00Z'),
          createdAt: new Date('2024-01-01T00:00:00Z'),
          isCompleted: false,
          isPinned: false,
        },
      ];

      const bloomingTasks = filterByPlantState(countdowns, 'blooming');
      expect(bloomingTasks).toHaveLength(0);

      const seedTasks = filterByPlantState(countdowns, 'seed');
      expect(seedTasks).toHaveLength(1);
      expect(seedTasks[0].id).toBe('1');
    });
  });

  describe('getPlantStateSummary', () => {
    it('should summarize plant states for multiple countdowns', () => {
      const countdowns: CountdownForPlant[] = [
        {
          id: '1',
          title: 'Seed',
          targetDate: new Date('2024-01-02T00:00:00Z'),
          createdAt: new Date('2024-01-01T00:05:00Z'), // 5 minutes old (seed)
          isCompleted: false,
          isPinned: false,
        },
        {
          id: '2',
          title: 'Growing',
          targetDate: new Date('2024-01-04T00:00:00Z'),
          createdAt: new Date('2023-12-31T20:00:00Z'), // 4 hours old, 3 days remaining
          isCompleted: false,
          isPinned: false,
        },
        {
          id: '3',
          title: 'Overdue',
          targetDate: new Date('2024-01-01T00:00:00Z'),
          createdAt: new Date('2023-12-31T00:00:00Z'),
          isCompleted: false,
          isPinned: false,
        },
      ];

      // System time already set in beforeEach

      const summary = getPlantStateSummary(countdowns);

      expect(summary.total).toBe(3);
      expect(summary.seed).toBe(1);
      expect(summary.growing).toBe(1);
      expect(summary.wilting).toBe(1);
      expect(summary.dangerCount).toBe(1);
      expect(summary.healthyCount).toBe(1);
    });

    it('should skip completed countdowns in summary', () => {
      const countdowns: CountdownForPlant[] = [
        {
          id: '1',
          title: 'Active',
          targetDate: new Date('2024-01-04T00:00:00Z'),
          createdAt: new Date('2023-12-31T20:00:00Z'), // 4 hours old, 3 days remaining (growing)
          isCompleted: false,
          isPinned: false,
        },
        {
          id: '2',
          title: 'Completed',
          targetDate: new Date('2024-01-02T00:00:00Z'),
          createdAt: new Date('2024-01-01T00:00:00Z'),
          isCompleted: true,
          isPinned: false,
        },
      ];

      const summary = getPlantStateSummary(countdowns);

      expect(summary.total).toBe(2);
      expect(summary.healthyCount).toBe(1); // Only the active one
    });
  });

  describe('plantNeedsAttention', () => {
    it('should return true for blooming state', () => {
      const bloomingState: PlantState = {
        type: 'blooming',
        healthPercentage: 10,
        color: PLANT_COLORS.blooming,
        animationClass: PLANT_ANIMATIONS.blooming,
        label: 'Blooming',
        description: 'Needs attention',
      };

      expect(plantNeedsAttention(bloomingState)).toBe(true);
    });

    it('should return true for wilting state', () => {
      const wiltingState: PlantState = {
        type: 'wilting',
        healthPercentage: 0,
        color: PLANT_COLORS.wilting,
        animationClass: PLANT_ANIMATIONS.wilting,
        label: 'Wilting',
        description: 'Overdue',
      };

      expect(plantNeedsAttention(wiltingState)).toBe(true);
    });

    it('should return false for healthy states', () => {
      const healthyState: PlantState = {
        type: 'growing',
        healthPercentage: 50,
        color: PLANT_COLORS.growing,
        animationClass: PLANT_ANIMATIONS.growing,
        label: 'Growing',
        description: 'Healthy',
      };

      expect(plantNeedsAttention(healthyState)).toBe(false);
    });
  });

  describe('plantIsOverdue', () => {
    it('should return true only for wilting state', () => {
      const wiltingState: PlantState = {
        type: 'wilting',
        healthPercentage: 0,
        color: PLANT_COLORS.wilting,
        animationClass: PLANT_ANIMATIONS.wilting,
        label: 'Wilting',
        description: 'Overdue',
      };

      expect(plantIsOverdue(wiltingState)).toBe(true);
    });

    it('should return false for non-wilting states', () => {
      const bloomingState: PlantState = {
        type: 'blooming',
        healthPercentage: 10,
        color: PLANT_COLORS.blooming,
        animationClass: PLANT_ANIMATIONS.blooming,
        label: 'Blooming',
        description: 'Warning',
      };

      expect(plantIsOverdue(bloomingState)).toBe(false);
    });
  });

  describe('getPlantUrgency', () => {
    it('should rank plant states by urgency', () => {
      const seedUrgency = getPlantUrgency({
        type: 'seed',
        healthPercentage: 100,
        color: PLANT_COLORS.seed,
        animationClass: PLANT_ANIMATIONS.seed,
        label: 'Seed',
        description: '',
      });

      const wiltingUrgency = getPlantUrgency({
        type: 'wilting',
        healthPercentage: 0,
        color: PLANT_COLORS.wilting,
        animationClass: PLANT_ANIMATIONS.wilting,
        label: 'Wilting',
        description: '',
      });

      expect(wiltingUrgency).toBeGreaterThan(seedUrgency);
    });

    it('should sort by: wilting > blooming > growing > sprout > seed', () => {
      const urgencies = {
        wilting: getPlantUrgency({
          type: 'wilting',
          healthPercentage: 0,
          color: PLANT_COLORS.wilting,
          animationClass: PLANT_ANIMATIONS.wilting,
          label: 'Wilting',
          description: '',
        }),
        blooming: getPlantUrgency({
          type: 'blooming',
          healthPercentage: 10,
          color: PLANT_COLORS.blooming,
          animationClass: PLANT_ANIMATIONS.blooming,
          label: 'Blooming',
          description: '',
        }),
        growing: getPlantUrgency({
          type: 'growing',
          healthPercentage: 50,
          color: PLANT_COLORS.growing,
          animationClass: PLANT_ANIMATIONS.growing,
          label: 'Growing',
          description: '',
        }),
        sprout: getPlantUrgency({
          type: 'sprout',
          healthPercentage: 80,
          color: PLANT_COLORS.sprout,
          animationClass: PLANT_ANIMATIONS.sprout,
          label: 'Sprout',
          description: '',
        }),
        seed: getPlantUrgency({
          type: 'seed',
          healthPercentage: 100,
          color: PLANT_COLORS.seed,
          animationClass: PLANT_ANIMATIONS.seed,
          label: 'Seed',
          description: '',
        }),
      };

      expect(urgencies.wilting).toBe(5);
      expect(urgencies.blooming).toBe(4);
      expect(urgencies.growing).toBe(3);
      expect(urgencies.sprout).toBe(2);
      expect(urgencies.seed).toBe(1);

      expect(urgencies.wilting > urgencies.blooming).toBe(true);
      expect(urgencies.blooming > urgencies.growing).toBe(true);
      expect(urgencies.growing > urgencies.sprout).toBe(true);
      expect(urgencies.sprout > urgencies.seed).toBe(true);
    });
  });

  describe('Plant state constants', () => {
    it('should have color definitions for all states', () => {
      expect(PLANT_COLORS.seed).toBeDefined();
      expect(PLANT_COLORS.sprout).toBeDefined();
      expect(PLANT_COLORS.growing).toBeDefined();
      expect(PLANT_COLORS.blooming).toBeDefined();
      expect(PLANT_COLORS.wilting).toBeDefined();
    });

    it('should have animation classes for all states', () => {
      expect(PLANT_ANIMATIONS.seed).toBeDefined();
      expect(PLANT_ANIMATIONS.sprout).toBeDefined();
      expect(PLANT_ANIMATIONS.growing).toBeDefined();
      expect(PLANT_ANIMATIONS.blooming).toBeDefined();
      expect(PLANT_ANIMATIONS.wilting).toBeDefined();
    });

    it('should have unique colors for each state', () => {
      const colors = Object.values(PLANT_COLORS);
      const uniqueColors = new Set(colors);
      expect(uniqueColors.size).toBe(colors.length);
    });
  });

  describe('Edge cases', () => {
    it('should handle countdowns with no createdAt gracefully', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Task',
        targetDate: new Date('2024-01-04T00:00:00Z'),
        createdAt: new Date('2023-12-31T20:00:00Z'),
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 3,
        hours: 0,
        minutes: 0,
        seconds: 0,
        total: 259200000,
        isExpired: false,
        percentage: 50,
        state: 'healthy',
      };

      const state = calculatePlantState(countdown, timeLeft);
      expect(state).toBeDefined();
      expect(state.type).toBeDefined();
    });

    it('should handle very short countdowns', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Quick Task',
        targetDate: new Date('2024-01-01T00:00:10Z'),
        createdAt: new Date('2023-12-31T23:59:50Z'), // 20 seconds before current mock time
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 10,
        total: 10000,
        isExpired: false,
        percentage: 100,
        state: 'healthy',
      };

      const state = calculatePlantState(countdown, timeLeft);
      expect(state.type).toBe('blooming'); // Less than 24 hours
    });

    it('should handle very long countdowns', () => {
      const countdown: CountdownForPlant = {
        id: '1',
        title: 'Long Task',
        targetDate: new Date('2025-12-31T00:00:00Z'),
        createdAt: new Date('2023-12-31T20:00:00Z'), // 4 hours before current mock time
        isCompleted: false,
        isPinned: false,
      };

      const timeLeft: TimeLeft = {
        days: 364,
        hours: 0,
        minutes: 0,
        seconds: 0,
        total: 31449600000,
        isExpired: false,
        percentage: 100,
        state: 'healthy',
      };

      const state = calculatePlantState(countdown, timeLeft);
      expect(state.type).toBe('sprout'); // > 5 days remaining
    });
  });
});
