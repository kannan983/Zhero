/**
 * Weather System for Living Garden UI
 * SPEC-GARDEN-001
 *
 * Calculates garden weather based on plant health states
 * Weather reflects the overall health of the garden
 */

import type { PlantStateSummary } from './plant-state';
import type { Season, SeasonType } from './season';

/**
 * Weather condition types
 */
export type WeatherType = 'sunny' | 'cloudy' | 'stormy' | 'rainy' | 'snowy';

/**
 * Weather intensity levels
 */
export type WeatherIntensity = 'light' | 'moderate' | 'heavy';

/**
 * Complete weather configuration
 */
export interface Weather {
  /** Weather type */
  type: WeatherType;
  /** Intensity level */
  intensity: WeatherIntensity;
  /** CSS class for weather effects */
  className: string;
  /** Description of current weather */
  description: string;
  /** Whether to show sun/moon */
  showCelestialBody: boolean;
  /** Cloud coverage percentage (0-100) */
  cloudCoverage: number;
  /** Whether precipitation is active */
  hasPrecipitation: boolean;
  /** Animation speed modifier (1.0 = normal) */
  animationSpeed: number;
}

/**
 * Weather configurations
 */
const WEATHER_CONFIG: Record<WeatherType, Omit<Weather, 'intensity'>> = {
  sunny: {
    type: 'sunny',
    className: 'weather-sunny',
    description: 'Beautiful sunny day',
    showCelestialBody: true,
    cloudCoverage: 10,
    hasPrecipitation: false,
    animationSpeed: 1.0,
  },
  cloudy: {
    type: 'cloudy',
    className: 'weather-cloudy',
    description: 'Partly cloudy',
    showCelestialBody: true,
    cloudCoverage: 50,
    hasPrecipitation: false,
    animationSpeed: 0.8,
  },
  stormy: {
    type: 'stormy',
    className: 'weather-stormy',
    description: 'Storm approaching',
    showCelestialBody: false,
    cloudCoverage: 90,
    hasPrecipitation: true,
    animationSpeed: 1.5,
  },
  rainy: {
    type: 'rainy',
    className: 'weather-rainy',
    description: 'Light rain',
    showCelestialBody: false,
    cloudCoverage: 70,
    hasPrecipitation: true,
    animationSpeed: 1.2,
  },
  snowy: {
    type: 'snowy',
    className: 'weather-snowy',
    description: 'Snowfall',
    showCelestialBody: false,
    cloudCoverage: 60,
    hasPrecipitation: true,
    animationSpeed: 0.6,
  },
};

/**
 * Calculate weather based on plant health summary
 *
 * Weather rules:
 * - All healthy: Sunny with occasional clouds
 * - Some warning (blooming): Cloudy
 * - Any overdue (wilting): Stormy
 * - Storm intensity increases with overdue count
 *
 * @param summary - Plant state summary
 * @param season - Current season (affects weather type)
 * @returns Weather configuration
 */
export function calculateWeather(
  summary: PlantStateSummary,
  season: Season
): Weather {
  const { dangerCount, warningCount, total } = summary;

  // Calculate health ratio
  const healthyRatio = total > 0 ? 1 - (dangerCount + warningCount) / total : 1;

  // Determine weather type and intensity based on health
  let weatherType: WeatherType;
  let intensity: WeatherIntensity;

  if (dangerCount > 0) {
    // Any overdue plants = stormy weather
    weatherType = 'stormy';

    // Intensity based on how many are overdue
    if (dangerCount >= 3) {
      intensity = 'heavy';
    } else if (dangerCount >= 2) {
      intensity = 'moderate';
    } else {
      intensity = 'light';
    }
  } else if (warningCount > 0) {
    // Warning plants = cloudy or rainy based on season
    if (season.type === 'winter') {
      weatherType = 'snowy';
    } else if (warningCount >= 3) {
      weatherType = 'rainy';
    } else {
      weatherType = 'cloudy';
    }

    if (warningCount >= 3) {
      intensity = 'heavy';
    } else if (warningCount >= 2) {
      intensity = 'moderate';
    } else {
      intensity = 'light';
    }
  } else {
    // All healthy = sunny
    weatherType = 'sunny';
    intensity = 'light';
  }

  const baseConfig = WEATHER_CONFIG[weatherType];

  // Adjust cloud coverage based on intensity
  const cloudCoverageMultiplier: Record<WeatherIntensity, number> = {
    light: 0.7,
    moderate: 1.0,
    heavy: 1.3,
  };

  const adjustedCloudCoverage = Math.min(
    100,
    baseConfig.cloudCoverage * cloudCoverageMultiplier[intensity]
  );

  // Adjust animation speed based on intensity
  const animationSpeedMultiplier: Record<WeatherIntensity, number> = {
    light: 0.8,
    moderate: 1.0,
    heavy: 1.4,
  };

  return {
    ...baseConfig,
    intensity,
    cloudCoverage: adjustedCloudCoverage,
    animationSpeed: baseConfig.animationSpeed * animationSpeedMultiplier[intensity],
    className: `${baseConfig.className} weather-${intensity}`,
    description: getWeatherDescription(weatherType, intensity),
  };
}

/**
 * Get human-readable weather description
 */
function getWeatherDescription(
  type: WeatherType,
  intensity: WeatherIntensity
): string {
  const descriptions: Record<WeatherType, Record<WeatherIntensity, string>> = {
    sunny: {
      light: 'Beautiful sunny day with gentle breeze',
      moderate: 'Warm and sunny',
      heavy: 'Bright and clear skies',
    },
    cloudy: {
      light: 'A few clouds drifting by',
      moderate: 'Partly cloudy skies',
      heavy: 'Overcast but dry',
    },
    stormy: {
      light: 'Storm clouds gathering',
      moderate: 'Storm brewing',
      heavy: 'Severe storm warning!',
    },
    rainy: {
      light: 'Light drizzle',
      moderate: 'Steady rain',
      heavy: 'Heavy rainfall',
    },
    snowy: {
      light: 'Light snow flurries',
      moderate: 'Steady snowfall',
      heavy: 'Heavy snow',
    },
  };

  return descriptions[type][intensity];
}

/**
 * Get weather-appropriate particle effect configuration
 */
export interface ParticleConfig {
  type: 'rain' | 'snow' | 'leaves' | 'petals' | 'sparkle' | 'lightning' | 'none';
  count: number;
  speed: number;
  opacity: number;
  size: { min: number; max: number };
}

/**
 * Get particle configuration for weather effect
 */
export function getWeatherParticles(
  weather: Weather,
  season: Season
): ParticleConfig {
  if (!weather.hasPrecipitation) {
    // Sunny or cloudy - show seasonal particles
    if (season.type === 'spring') {
      return {
        type: 'petals',
        count: 15,
        speed: 0.5,
        opacity: 0.8,
        size: { min: 8, max: 16 },
      };
    }
    if (season.type === 'fall') {
      return {
        type: 'leaves',
        count: 20,
        speed: 0.7,
        opacity: 0.9,
        size: { min: 12, max: 24 },
      };
    }
    return {
      type: 'sparkle',
      count: 10,
      speed: 0.3,
      opacity: 0.6,
      size: { min: 2, max: 6 },
    };
  }

  // Precipitation particles based on weather type
  switch (weather.type) {
    case 'snowy':
      return {
        type: 'snow',
        count: weather.intensity === 'heavy' ? 100 : weather.intensity === 'moderate' ? 60 : 30,
        speed: 0.4 * weather.animationSpeed,
        opacity: 0.9,
        size: { min: 3, max: 8 },
      };
    case 'rainy':
      return {
        type: 'rain',
        count: weather.intensity === 'heavy' ? 150 : weather.intensity === 'moderate' ? 80 : 40,
        speed: 1.5 * weather.animationSpeed,
        opacity: 0.6,
        size: { min: 2, max: 4 },
      };
    case 'stormy':
      return {
        type: 'rain',
        count: weather.intensity === 'heavy' ? 200 : weather.intensity === 'moderate' ? 120 : 60,
        speed: 2.0 * weather.animationSpeed,
        opacity: 0.8,
        size: { min: 2, max: 6 },
      };
    default:
      return {
        type: 'none',
        count: 0,
        speed: 0,
        opacity: 0,
        size: { min: 0, max: 0 },
      };
  }
}

/**
 * Get lightning flash configuration for storms
 */
export interface LightningConfig {
  enabled: boolean;
  frequency: number; // flashes per minute
  intensity: number; // 0-1
}

/**
 * Get lightning configuration for stormy weather
 */
export function getLightningConfig(weather: Weather): LightningConfig {
  if (weather.type !== 'stormy') {
    return { enabled: false, frequency: 0, intensity: 0 };
  }

  const config: Record<WeatherIntensity, LightningConfig> = {
    light: { enabled: true, frequency: 2, intensity: 0.3 },
    moderate: { enabled: true, frequency: 5, intensity: 0.5 },
    heavy: { enabled: true, frequency: 10, intensity: 0.8 },
  };

  return config[weather.intensity];
}

/**
 * Get wind effect configuration
 */
export interface WindConfig {
  strength: number; // 0-1 (affects plant sway)
  direction: 'left' | 'right';
  gusty: boolean;
}

/**
 * Calculate wind configuration based on weather
 */
export function getWindConfig(weather: Weather): WindConfig {
  let strength: number;
  let gusty = false;

  switch (weather.type) {
    case 'stormy':
      strength = 0.8 + (weather.intensity === 'heavy' ? 0.2 : 0);
      gusty = true;
      break;
    case 'rainy':
      strength = 0.4 + (weather.intensity === 'heavy' ? 0.2 : 0);
      gusty = weather.intensity === 'heavy';
      break;
    case 'cloudy':
      strength = 0.3;
      gusty = false;
      break;
    case 'snowy':
      strength = 0.2;
      gusty = false;
      break;
    default:
      strength = 0.1;
      gusty = false;
  }

  // Randomize direction
  const direction = Math.random() > 0.5 ? 'left' : 'right';

  return { strength, direction, gusty };
}

/**
 * Calculate overall garden mood based on weather
 */
export type GardenMood = 'peaceful' | 'active' | 'tense' | 'urgent';

/**
 * Get garden mood from weather
 */
export function getGardenMood(weather: Weather): GardenMood {
  switch (weather.type) {
    case 'sunny':
      return 'peaceful';
    case 'cloudy':
      return 'active';
    case 'rainy':
    case 'snowy':
      return weather.intensity === 'heavy' ? 'tense' : 'active';
    case 'stormy':
      return weather.intensity === 'heavy' ? 'urgent' : 'tense';
    default:
      return 'peaceful';
  }
}

/**
 * Get background filter for weather effects
 */
export function getWeatherFilter(weather: Weather): string {
  switch (weather.type) {
    case 'sunny':
      return 'brightness(1.1) saturate(1.1)';
    case 'cloudy':
      return 'brightness(0.95) saturate(0.9)';
    case 'rainy':
      return `brightness(0.85) saturate(0.85) contrast(${1 - weather.cloudCoverage * 0.001})`;
    case 'snowy':
      return 'brightness(1.05) saturate(0.7) contrast(0.95)';
    case 'stormy':
      return `brightness(0.7) saturate(0.6) contrast(${1.1 + weather.cloudCoverage * 0.002})`;
    default:
      return 'none';
  }
}

/**
 * Get ambient audio hint for weather
 * (Returns audio file names that would need to be loaded)
 */
export function getWeatherAudioHint(weather: Weather): string[] {
  const audioHints: Record<WeatherType, string[]> = {
    sunny: ['birds', 'breeze'],
    cloudy: ['wind-light'],
    rainy: ['rain', 'drips'],
    snowy: ['wind-cold', 'crunch'],
    stormy: ['thunder', 'heavy-rain', 'wind-strong'],
  };

  return audioHints[weather.type];
}
