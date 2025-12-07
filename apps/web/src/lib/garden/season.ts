/**
 * Season System for Living Garden UI
 * SPEC-GARDEN-001
 *
 * Detects current season based on Northern Hemisphere calendar
 * Each season has unique visual theming
 */

/**
 * Season types
 */
export type SeasonType = 'spring' | 'summer' | 'fall' | 'winter';

/**
 * Complete season configuration with visual properties
 */
export interface Season {
  /** Season identifier */
  type: SeasonType;
  /** Display name */
  name: string;
  /** Plant type for this season */
  plantType: string;
  /** Harvest item earned when completing a countdown */
  harvestItem: string;
  /** Background gradient CSS */
  backgroundGradient: string;
  /** Primary color for the season */
  primaryColor: string;
  /** Secondary color for the season */
  secondaryColor: string;
  /** Accent color for highlights */
  accentColor: string;
  /** Weather effects available */
  weatherEffects: string[];
  /** CSS class for the season */
  className: string;
  /** Start date (month-day format) */
  startDate: string;
  /** End date (month-day format) */
  endDate: string;
}

/**
 * Season definitions following Northern Hemisphere calendar
 * Spring: March 20 - June 20
 * Summer: June 21 - September 21
 * Fall: September 22 - December 20
 * Winter: December 21 - March 19
 */
export const SEASONS: Record<SeasonType, Season> = {
  spring: {
    type: 'spring',
    name: 'Spring',
    plantType: 'Cherry Blossom',
    harvestItem: 'Cherry',
    backgroundGradient: 'linear-gradient(180deg, #fce7f3 0%, #fbcfe8 50%, #f9a8d4 100%)',
    primaryColor: '#ec4899', // pink-500
    secondaryColor: '#f9a8d4', // pink-300
    accentColor: '#fdf2f8', // pink-50
    weatherEffects: ['petals', 'light-rain', 'rainbow'],
    className: 'season-spring',
    startDate: '03-20',
    endDate: '06-20',
  },
  summer: {
    type: 'summer',
    name: 'Summer',
    plantType: 'Sunflower',
    harvestItem: 'Apple',
    backgroundGradient: 'linear-gradient(180deg, #fef3c7 0%, #fcd34d 50%, #f59e0b 100%)',
    primaryColor: '#f59e0b', // amber-500
    secondaryColor: '#fcd34d', // amber-300
    accentColor: '#fffbeb', // amber-50
    weatherEffects: ['sun-rays', 'heat-shimmer', 'butterflies'],
    className: 'season-summer',
    startDate: '06-21',
    endDate: '09-21',
  },
  fall: {
    type: 'fall',
    name: 'Fall',
    plantType: 'Maple',
    harvestItem: 'Pumpkin',
    backgroundGradient: 'linear-gradient(180deg, #fed7aa 0%, #fb923c 50%, #ea580c 100%)',
    primaryColor: '#ea580c', // orange-600
    secondaryColor: '#fb923c', // orange-400
    accentColor: '#fff7ed', // orange-50
    weatherEffects: ['falling-leaves', 'wind', 'mist'],
    className: 'season-fall',
    startDate: '09-22',
    endDate: '12-20',
  },
  winter: {
    type: 'winter',
    name: 'Winter',
    plantType: 'Evergreen',
    harvestItem: 'Gift',
    backgroundGradient: 'linear-gradient(180deg, #e0f2fe 0%, #bae6fd 50%, #7dd3fc 100%)',
    primaryColor: '#0ea5e9', // sky-500
    secondaryColor: '#7dd3fc', // sky-300
    accentColor: '#f0f9ff', // sky-50
    weatherEffects: ['snow', 'frost', 'aurora'],
    className: 'season-winter',
    startDate: '12-21',
    endDate: '03-19',
  },
};

/**
 * Parse a date string in MM-DD format
 */
function parseSeasonDate(dateStr: string, year: number): Date {
  const [month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Check if a date falls within a season's date range
 */
function isDateInSeason(date: Date, season: Season): boolean {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  // Handle winter which spans across years
  if (season.type === 'winter') {
    const winterStartCurrent = parseSeasonDate(season.startDate, year);
    const winterEndNext = parseSeasonDate(season.endDate, year + 1);
    const winterStartPrev = parseSeasonDate(season.startDate, year - 1);
    const winterEndCurrent = parseSeasonDate(season.endDate, year);

    // Check if in Dec 21 - Dec 31 of current year
    if (date >= winterStartCurrent && month === 12) {
      return true;
    }
    // Check if in Jan 1 - Mar 19 of current year
    if (month >= 1 && month <= 3 && day <= 19) {
      // Need to check if we're past Mar 19
      if (month < 3 || (month === 3 && day <= 19)) {
        return true;
      }
    }
    return false;
  }

  // For other seasons, simple date range check
  const seasonStart = parseSeasonDate(season.startDate, year);
  const seasonEnd = parseSeasonDate(season.endDate, year);

  return date >= seasonStart && date <= seasonEnd;
}

/**
 * Detect current season based on date
 *
 * @param date - Date to check (defaults to current date)
 * @returns Current season configuration
 *
 * @example
 * ```tsx
 * const season = getCurrentSeason();
 * console.log(season.name); // "Summer"
 * console.log(season.plantType); // "Sunflower"
 * ```
 */
export function getCurrentSeason(date: Date = new Date()): Season {
  // Check each season in order
  for (const seasonType of ['spring', 'summer', 'fall', 'winter'] as SeasonType[]) {
    const season = SEASONS[seasonType];
    if (isDateInSeason(date, season)) {
      return season;
    }
  }

  // Fallback to spring (should never happen)
  return SEASONS.spring;
}

/**
 * Get season by type
 */
export function getSeason(type: SeasonType): Season {
  return SEASONS[type];
}

/**
 * Get all seasons as an array
 */
export function getAllSeasons(): Season[] {
  return Object.values(SEASONS);
}

/**
 * Calculate days until next season
 */
export function getDaysUntilNextSeason(date: Date = new Date()): {
  nextSeason: Season;
  daysRemaining: number;
} {
  const currentSeason = getCurrentSeason(date);
  const year = date.getFullYear();

  // Determine next season
  const seasonOrder: SeasonType[] = ['spring', 'summer', 'fall', 'winter'];
  const currentIndex = seasonOrder.indexOf(currentSeason.type);
  const nextIndex = (currentIndex + 1) % 4;
  const nextSeason = SEASONS[seasonOrder[nextIndex]];

  // Calculate next season start date
  let nextSeasonStart = parseSeasonDate(nextSeason.startDate, year);

  // If next season starts next year (winter -> spring transition)
  if (nextSeasonStart <= date) {
    nextSeasonStart = parseSeasonDate(nextSeason.startDate, year + 1);
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const daysRemaining = Math.ceil(
    (nextSeasonStart.getTime() - date.getTime()) / msPerDay
  );

  return { nextSeason, daysRemaining };
}

/**
 * Get season-specific plant SVG component name
 */
export function getSeasonalPlantComponent(season: Season): string {
  const componentMap: Record<SeasonType, string> = {
    spring: 'CherryBlossomPlant',
    summer: 'SunflowerPlant',
    fall: 'MaplePlant',
    winter: 'EvergreenPlant',
  };
  return componentMap[season.type];
}

/**
 * Get season-specific harvest item emoji
 */
export function getHarvestEmoji(season: Season): string {
  const emojiMap: Record<SeasonType, string> = {
    spring: '\uD83C\uDF52', // cherry
    summer: '\uD83C\uDF4E', // apple
    fall: '\uD83C\uDF83', // pumpkin
    winter: '\uD83C\uDF81', // gift
  };
  return emojiMap[season.type];
}

/**
 * Check if it's currently night time (for night garden mode)
 * Night is defined as between 7 PM and 6 AM
 */
export function isNightTime(date: Date = new Date()): boolean {
  const hour = date.getHours();
  return hour >= 19 || hour < 6;
}

/**
 * Get time of day for lighting effects
 */
export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';

export function getTimeOfDay(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours();

  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

/**
 * Get background gradient based on time of day
 */
export function getTimeBasedGradient(
  season: Season,
  timeOfDay: TimeOfDay
): string {
  const gradients: Record<TimeOfDay, Record<SeasonType, string>> = {
    dawn: {
      spring: 'linear-gradient(180deg, #fdf4ff 0%, #fce7f3 50%, #fbcfe8 100%)',
      summer: 'linear-gradient(180deg, #fefce8 0%, #fef3c7 50%, #fde68a 100%)',
      fall: 'linear-gradient(180deg, #fff7ed 0%, #fed7aa 50%, #fdba74 100%)',
      winter: 'linear-gradient(180deg, #f0f9ff 0%, #e0f2fe 50%, #bae6fd 100%)',
    },
    day: {
      spring: season.backgroundGradient,
      summer: season.backgroundGradient,
      fall: season.backgroundGradient,
      winter: season.backgroundGradient,
    },
    dusk: {
      spring: 'linear-gradient(180deg, #fdf2f8 0%, #f5d0fe 50%, #d946ef 100%)',
      summer: 'linear-gradient(180deg, #fef3c7 0%, #fbbf24 50%, #f97316 100%)',
      fall: 'linear-gradient(180deg, #fed7aa 0%, #f97316 50%, #dc2626 100%)',
      winter: 'linear-gradient(180deg, #e0f2fe 0%, #a78bfa 50%, #7c3aed 100%)',
    },
    night: {
      spring: 'linear-gradient(180deg, #1e1b4b 0%, #312e81 50%, #3730a3 100%)',
      summer: 'linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
      fall: 'linear-gradient(180deg, #1c1917 0%, #292524 50%, #44403c 100%)',
      winter: 'linear-gradient(180deg, #0c4a6e 0%, #075985 50%, #0284c7 100%)',
    },
  };

  return gradients[timeOfDay][season.type];
}
