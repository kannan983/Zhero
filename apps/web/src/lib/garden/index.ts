/**
 * Living Garden UI System - Utilities
 * SPEC-GARDEN-001
 *
 * Exports all garden utility functions and types
 */

// Plant State
export {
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
  type PlantStateType,
  type CountdownForPlant,
  type PlantStateSummary,
} from './plant-state';

// Season
export {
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
  type Season,
  type SeasonType,
  type TimeOfDay,
} from './season';

// Weather
export {
  calculateWeather,
  getWeatherParticles,
  getLightningConfig,
  getWindConfig,
  getGardenMood,
  getWeatherFilter,
  getWeatherAudioHint,
  type Weather,
  type WeatherType,
  type WeatherIntensity,
  type ParticleConfig,
  type LightningConfig,
  type WindConfig,
  type GardenMood,
} from './weather';
