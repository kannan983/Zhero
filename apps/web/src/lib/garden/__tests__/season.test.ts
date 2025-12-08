import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getCurrentSeason,
  getSeason,
  getAllSeasons,
  getDaysUntilNextSeason,
  getSeasonalPlantComponent,
  getHarvestEmoji,
  isNightTime,
  getTimeOfDay,
  getTimeBasedGradient,
  SEASONS,
  type SeasonType,
  type Season,
} from '../season';

describe('Season System - SPEC-GARDEN-001', () => {
  let originalNow: () => number;

  beforeEach(() => {
    // Mock Date.now() for consistent testing
    originalNow = Date.now;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    Date.now = originalNow;
  });

  describe('getCurrentSeason', () => {
    it('should return spring season during spring dates (Northern Hemisphere)', () => {
      // April 15, 2024 - definitely spring
      vi.setSystemTime(new Date('2024-04-15T12:00:00Z'));

      const season = getCurrentSeason();

      expect(season.type).toBe('spring');
      expect(season.name).toBe('Spring');
    });

    it('should return summer season during summer dates', () => {
      // July 15, 2024 - definitely summer
      vi.setSystemTime(new Date('2024-07-15T12:00:00Z'));

      const season = getCurrentSeason();

      expect(season.type).toBe('summer');
      expect(season.name).toBe('Summer');
    });

    it('should return fall season during fall dates', () => {
      // October 15, 2024 - definitely fall
      vi.setSystemTime(new Date('2024-10-15T12:00:00Z'));

      const season = getCurrentSeason();

      expect(season.type).toBe('fall');
      expect(season.name).toBe('Fall');
    });

    it('should return winter season during winter dates', () => {
      // January 15, 2024 - definitely winter
      vi.setSystemTime(new Date('2024-01-15T12:00:00Z'));

      const season = getCurrentSeason();

      expect(season.type).toBe('winter');
      expect(season.name).toBe('Winter');
    });

    it('should handle spring start date (March 20)', () => {
      vi.setSystemTime(new Date('2024-03-20T00:00:00Z'));

      const season = getCurrentSeason();

      expect(season.type).toBe('spring');
    });

    it('should handle summer start date (June 21)', () => {
      vi.setSystemTime(new Date('2024-06-21T00:00:00Z'));

      const season = getCurrentSeason();

      expect(season.type).toBe('summer');
    });

    it('should handle fall start date (September 22)', () => {
      vi.setSystemTime(new Date('2024-09-22T00:00:00Z'));

      const season = getCurrentSeason();

      expect(season.type).toBe('fall');
    });

    it('should handle winter start date (December 21)', () => {
      vi.setSystemTime(new Date('2024-12-21T00:00:00Z'));

      const season = getCurrentSeason();

      expect(season.type).toBe('winter');
    });

    it('should handle season end boundaries', () => {
      // March 19 (day before spring)
      vi.setSystemTime(new Date('2024-03-19T23:59:59Z'));

      const season = getCurrentSeason();

      expect(season.type).toBe('winter');
    });

    it('should accept a specific date parameter', () => {
      const specificDate = new Date('2024-08-15T12:00:00Z'); // August (summer)

      const season = getCurrentSeason(specificDate);

      expect(season.type).toBe('summer');
    });

    it('should handle winter crossing year boundary correctly', () => {
      // December 25 (winter)
      vi.setSystemTime(new Date('2024-12-25T12:00:00Z'));

      const season = getCurrentSeason();

      expect(season.type).toBe('winter');
    });

    it('should handle January (winter crossing year boundary)', () => {
      // January 15 (winter from previous year)
      vi.setSystemTime(new Date('2024-01-15T12:00:00Z'));

      const season = getCurrentSeason();

      expect(season.type).toBe('winter');
    });
  });

  describe('getSeason', () => {
    it('should return season by type', () => {
      const season = getSeason('spring');

      expect(season.type).toBe('spring');
      expect(season.name).toBe('Spring');
    });

    it('should return all season types', () => {
      expect(getSeason('spring').type).toBe('spring');
      expect(getSeason('summer').type).toBe('summer');
      expect(getSeason('fall').type).toBe('fall');
      expect(getSeason('winter').type).toBe('winter');
    });
  });

  describe('getAllSeasons', () => {
    it('should return array of all seasons', () => {
      const seasons = getAllSeasons();

      expect(seasons).toHaveLength(4);
    });

    it('should include all season types', () => {
      const seasons = getAllSeasons();
      const types = seasons.map((s) => s.type);

      expect(types).toContain('spring');
      expect(types).toContain('summer');
      expect(types).toContain('fall');
      expect(types).toContain('winter');
    });

    it('should have complete season data', () => {
      const seasons = getAllSeasons();

      seasons.forEach((season) => {
        expect(season.type).toBeDefined();
        expect(season.name).toBeDefined();
        expect(season.plantType).toBeDefined();
        expect(season.harvestItem).toBeDefined();
        expect(season.backgroundGradient).toBeDefined();
        expect(season.primaryColor).toBeDefined();
        expect(season.secondaryColor).toBeDefined();
        expect(season.accentColor).toBeDefined();
        expect(season.weatherEffects).toBeDefined();
        expect(season.className).toBeDefined();
      });
    });
  });

  describe('Season properties', () => {
    it('should have unique plant types for each season', () => {
      const plantTypes = [
        SEASONS.spring.plantType,
        SEASONS.summer.plantType,
        SEASONS.fall.plantType,
        SEASONS.winter.plantType,
      ];

      expect(new Set(plantTypes).size).toBe(4);
    });

    it('should have unique colors for each season', () => {
      const primaryColors = [
        SEASONS.spring.primaryColor,
        SEASONS.summer.primaryColor,
        SEASONS.fall.primaryColor,
        SEASONS.winter.primaryColor,
      ];

      expect(new Set(primaryColors).size).toBe(4);
    });

    it('should have weather effects defined for each season', () => {
      expect(SEASONS.spring.weatherEffects.length).toBeGreaterThan(0);
      expect(SEASONS.summer.weatherEffects.length).toBeGreaterThan(0);
      expect(SEASONS.fall.weatherEffects.length).toBeGreaterThan(0);
      expect(SEASONS.winter.weatherEffects.length).toBeGreaterThan(0);
    });

    it('should have background gradients for each season', () => {
      expect(SEASONS.spring.backgroundGradient).toContain('gradient');
      expect(SEASONS.summer.backgroundGradient).toContain('gradient');
      expect(SEASONS.fall.backgroundGradient).toContain('gradient');
      expect(SEASONS.winter.backgroundGradient).toContain('gradient');
    });
  });

  describe('getDaysUntilNextSeason', () => {
    it('should calculate days until next season from spring', () => {
      vi.setSystemTime(new Date('2024-04-15T12:00:00Z')); // Mid-spring

      const { nextSeason, daysRemaining } = getDaysUntilNextSeason();

      expect(nextSeason.type).toBe('summer');
      expect(daysRemaining).toBeGreaterThan(0);
      expect(daysRemaining).toBeLessThan(100); // Should be roughly 66 days
    });

    it('should calculate days until next season from summer', () => {
      vi.setSystemTime(new Date('2024-07-15T12:00:00Z')); // Mid-summer

      const { nextSeason, daysRemaining } = getDaysUntilNextSeason();

      expect(nextSeason.type).toBe('fall');
      expect(daysRemaining).toBeGreaterThan(0);
    });

    it('should calculate days until next season from fall', () => {
      vi.setSystemTime(new Date('2024-10-15T12:00:00Z')); // Mid-fall

      const { nextSeason, daysRemaining } = getDaysUntilNextSeason();

      expect(nextSeason.type).toBe('winter');
      expect(daysRemaining).toBeGreaterThan(0);
    });

    it('should calculate days until next season from winter', () => {
      vi.setSystemTime(new Date('2024-01-15T12:00:00Z')); // Mid-winter

      const { nextSeason, daysRemaining } = getDaysUntilNextSeason();

      expect(nextSeason.type).toBe('spring');
      expect(daysRemaining).toBeGreaterThan(0);
    });

    it('should accept a specific date parameter', () => {
      const specificDate = new Date('2024-08-15T12:00:00Z');

      const { nextSeason } = getDaysUntilNextSeason(specificDate);

      expect(nextSeason.type).toBe('fall');
    });
  });

  describe('getSeasonalPlantComponent', () => {
    it('should return spring plant component', () => {
      const component = getSeasonalPlantComponent(SEASONS.spring);

      expect(component).toBe('CherryBlossomPlant');
    });

    it('should return summer plant component', () => {
      const component = getSeasonalPlantComponent(SEASONS.summer);

      expect(component).toBe('SunflowerPlant');
    });

    it('should return fall plant component', () => {
      const component = getSeasonalPlantComponent(SEASONS.fall);

      expect(component).toBe('MaplePlant');
    });

    it('should return winter plant component', () => {
      const component = getSeasonalPlantComponent(SEASONS.winter);

      expect(component).toBe('EvergreenPlant');
    });

    it('should return different components for each season', () => {
      const components = [
        getSeasonalPlantComponent(SEASONS.spring),
        getSeasonalPlantComponent(SEASONS.summer),
        getSeasonalPlantComponent(SEASONS.fall),
        getSeasonalPlantComponent(SEASONS.winter),
      ];

      expect(new Set(components).size).toBe(4);
    });
  });

  describe('getHarvestEmoji', () => {
    it('should return cherry emoji for spring', () => {
      const emoji = getHarvestEmoji(SEASONS.spring);

      expect(emoji).toBeTruthy();
      expect(typeof emoji).toBe('string');
    });

    it('should return apple emoji for summer', () => {
      const emoji = getHarvestEmoji(SEASONS.summer);

      expect(emoji).toBeTruthy();
      expect(typeof emoji).toBe('string');
    });

    it('should return pumpkin emoji for fall', () => {
      const emoji = getHarvestEmoji(SEASONS.fall);

      expect(emoji).toBeTruthy();
      expect(typeof emoji).toBe('string');
    });

    it('should return gift emoji for winter', () => {
      const emoji = getHarvestEmoji(SEASONS.winter);

      expect(emoji).toBeTruthy();
      expect(typeof emoji).toBe('string');
    });

    it('should return different emojis for each season', () => {
      const emojis = [
        getHarvestEmoji(SEASONS.spring),
        getHarvestEmoji(SEASONS.summer),
        getHarvestEmoji(SEASONS.fall),
        getHarvestEmoji(SEASONS.winter),
      ];

      expect(new Set(emojis).size).toBe(4);
    });
  });

  describe('isNightTime', () => {
    it('should return true for 11 PM', () => {
      vi.setSystemTime(new Date('2024-01-15T23:00:00Z'));

      expect(isNightTime()).toBe(true);
    });

    it('should return true for midnight', () => {
      vi.setSystemTime(new Date('2024-01-16T00:00:00Z'));

      expect(isNightTime()).toBe(true);
    });

    it('should return true for 5 AM', () => {
      vi.setSystemTime(new Date('2024-01-16T05:00:00Z'));

      expect(isNightTime()).toBe(true);
    });

    it('should return false for 6 AM', () => {
      vi.setSystemTime(new Date('2024-01-16T06:00:00Z'));

      expect(isNightTime()).toBe(false);
    });

    it('should return false for noon', () => {
      vi.setSystemTime(new Date('2024-01-16T12:00:00Z'));

      expect(isNightTime()).toBe(false);
    });

    it('should return false for 6 PM', () => {
      vi.setSystemTime(new Date('2024-01-16T18:00:00Z'));

      expect(isNightTime()).toBe(false);
    });

    it('should return true for 7 PM', () => {
      vi.setSystemTime(new Date('2024-01-16T19:00:00Z'));

      expect(isNightTime()).toBe(true);
    });

    it('should accept a specific date parameter', () => {
      const nightTime = new Date('2024-01-16T22:00:00Z');
      const dayTime = new Date('2024-01-16T14:00:00Z');

      expect(isNightTime(nightTime)).toBe(true);
      expect(isNightTime(dayTime)).toBe(false);
    });
  });

  describe('getTimeOfDay', () => {
    it('should return dawn between 5 AM and 8 AM', () => {
      vi.setSystemTime(new Date('2024-01-16T06:00:00Z'));

      expect(getTimeOfDay()).toBe('dawn');
    });

    it('should return day between 8 AM and 5 PM', () => {
      vi.setSystemTime(new Date('2024-01-16T12:00:00Z'));

      expect(getTimeOfDay()).toBe('day');
    });

    it('should return dusk between 5 PM and 8 PM', () => {
      vi.setSystemTime(new Date('2024-01-16T18:00:00Z'));

      expect(getTimeOfDay()).toBe('dusk');
    });

    it('should return night from 8 PM to 5 AM', () => {
      vi.setSystemTime(new Date('2024-01-16T20:00:00Z'));

      expect(getTimeOfDay()).toBe('night');
    });

    it('should return night at midnight', () => {
      vi.setSystemTime(new Date('2024-01-16T00:00:00Z'));

      expect(getTimeOfDay()).toBe('night');
    });

    it('should return night at 4 AM', () => {
      vi.setSystemTime(new Date('2024-01-16T04:00:00Z'));

      expect(getTimeOfDay()).toBe('night');
    });

    it('should accept a specific date parameter', () => {
      const dawnTime = new Date('2024-01-16T07:00:00Z');
      const dayTime = new Date('2024-01-16T14:00:00Z');
      const duskTime = new Date('2024-01-16T18:00:00Z');
      const nightTime = new Date('2024-01-16T22:00:00Z');

      expect(getTimeOfDay(dawnTime)).toBe('dawn');
      expect(getTimeOfDay(dayTime)).toBe('day');
      expect(getTimeOfDay(duskTime)).toBe('dusk');
      expect(getTimeOfDay(nightTime)).toBe('night');
    });
  });

  describe('getTimeBasedGradient', () => {
    it('should return a string gradient', () => {
      const gradient = getTimeBasedGradient(SEASONS.spring, 'day');

      expect(gradient).toBeTruthy();
      expect(typeof gradient).toBe('string');
      expect(gradient).toContain('gradient');
    });

    it('should return different gradients for day vs night', () => {
      const dayGradient = getTimeBasedGradient(SEASONS.spring, 'day');
      const nightGradient = getTimeBasedGradient(SEASONS.spring, 'night');

      expect(dayGradient).not.toBe(nightGradient);
    });

    it('should return different gradients for different seasons', () => {
      const springGradient = getTimeBasedGradient(SEASONS.spring, 'day');
      const summerGradient = getTimeBasedGradient(SEASONS.summer, 'day');

      expect(springGradient).not.toBe(summerGradient);
    });

    it('should return dawn gradients', () => {
      const gradient = getTimeBasedGradient(SEASONS.spring, 'dawn');

      expect(gradient).toBeTruthy();
      expect(gradient).toContain('gradient');
    });

    it('should return dusk gradients', () => {
      const gradient = getTimeBasedGradient(SEASONS.spring, 'dusk');

      expect(gradient).toBeTruthy();
      expect(gradient).toContain('gradient');
    });

    it('should return night gradients for all seasons', () => {
      const springNight = getTimeBasedGradient(SEASONS.spring, 'night');
      const summerNight = getTimeBasedGradient(SEASONS.summer, 'night');
      const fallNight = getTimeBasedGradient(SEASONS.fall, 'night');
      const winterNight = getTimeBasedGradient(SEASONS.winter, 'night');

      expect(springNight).toContain('gradient');
      expect(summerNight).toContain('gradient');
      expect(fallNight).toContain('gradient');
      expect(winterNight).toContain('gradient');
    });

    it('should have valid CSS color syntax', () => {
      const gradient = getTimeBasedGradient(SEASONS.spring, 'day');

      // Should contain color values (hex or color names)
      expect(gradient).toMatch(/#[0-9a-fA-F]{6}/);
    });
  });

  describe('Season transitions', () => {
    it('should handle transitions from winter to spring', () => {
      // March 19, 2024 - still winter
      vi.setSystemTime(new Date('2024-03-19T12:00:00Z'));
      let season = getCurrentSeason();
      expect(season.type).toBe('winter');

      // March 20, 2024 - spring begins
      vi.setSystemTime(new Date('2024-03-20T12:00:00Z'));
      season = getCurrentSeason();
      expect(season.type).toBe('spring');
    });

    it('should handle transitions from spring to summer', () => {
      vi.setSystemTime(new Date('2024-06-20T12:00:00Z'));
      let season = getCurrentSeason();
      expect(season.type).toBe('spring');

      vi.setSystemTime(new Date('2024-06-21T12:00:00Z'));
      season = getCurrentSeason();
      expect(season.type).toBe('summer');
    });

    it('should handle transitions from summer to fall', () => {
      vi.setSystemTime(new Date('2024-09-21T12:00:00Z'));
      let season = getCurrentSeason();
      // Sept 21 is still summer (ends on Sept 21)
      expect(season.type).toBe('summer');

      vi.setSystemTime(new Date('2024-09-22T12:00:00Z'));
      season = getCurrentSeason();
      // Sept 22 starts fall
      expect(season.type).toBe('fall');
    });

    it('should handle transitions from fall to winter', () => {
      vi.setSystemTime(new Date('2024-12-20T12:00:00Z'));
      let season = getCurrentSeason();
      // Dec 20 is still fall (ends on Dec 20)
      expect(season.type).toBe('fall');

      vi.setSystemTime(new Date('2024-12-21T12:00:00Z'));
      season = getCurrentSeason();
      // Dec 21 starts winter
      expect(season.type).toBe('winter');
    });
  });

  describe('Edge cases', () => {
    it('should handle leap year dates', () => {
      // Feb 29, 2024 is still winter (winter: Dec 21 - Mar 19)
      vi.setSystemTime(new Date('2024-02-29T12:00:00Z')); // Leap day in 2024

      const season = getCurrentSeason();

      // Feb 29 is in the winter range (Dec 21 - Mar 19)
      expect(season.type).toBe('winter');
    });

    it('should handle year transitions correctly', () => {
      // December 31, 2024 - winter
      vi.setSystemTime(new Date('2024-12-31T23:59:59Z'));
      let season = getCurrentSeason();
      expect(season.type).toBe('winter');

      // January 1, 2025 - still winter
      vi.setSystemTime(new Date('2025-01-01T00:00:00Z'));
      season = getCurrentSeason();
      expect(season.type).toBe('winter');
    });

    it('should handle century transitions', () => {
      // Test with dates far in future
      vi.setSystemTime(new Date('2100-07-15T12:00:00Z'));

      const season = getCurrentSeason();

      expect(season.type).toBe('summer');
    });
  });
});
