'use client';

import React, { useMemo, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  getCurrentSeason,
  getTimeOfDay,
  calculateWeather,
  getWeatherParticles,
  getLightningConfig,
  getPlantStateSummary,
  type CountdownForPlant,
  type Season,
} from '@/lib/garden';
import { SpringBackground, SummerBackground, FallBackground, WinterBackground } from './backgrounds';
import { GardenLayout } from './garden-layout';
import { NightGarden, useNightMode } from './night-garden';
import { WeatherEffect } from './effects/weather';
import { HarvestAnimation, useHarvestAnimation } from './harvest-animation';

export interface GardenProps {
  /** Countdowns to display as plants */
  countdowns: CountdownForPlant[];
  /** Featured countdown ID */
  featuredId?: string;
  /** Override season (default: auto-detect) */
  season?: Season;
  /** Night mode: true, false, or 'auto' */
  nightMode?: boolean | 'auto';
  /** Show weather effects */
  showWeather?: boolean;
  /** Show seasonal background */
  showBackground?: boolean;
  /** Plant layout mode */
  layout?: 'grid' | 'organic' | 'rows';
  /** Plant size */
  plantSize?: 'sm' | 'md' | 'lg';
  /** Show plant titles */
  showTitles?: boolean;
  /** Enable animations */
  animate?: boolean;
  /** Click handler for plant */
  onPlantClick?: (countdown: CountdownForPlant) => void;
  /** Handler when countdown completes */
  onCountdownComplete?: (countdown: CountdownForPlant) => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Main Garden Component
 *
 * The complete Living Garden UI that combines:
 * - Seasonal backgrounds (Spring, Summer, Fall, Winter)
 * - Weather effects based on plant health
 * - Night mode with fireflies
 * - Plants that grow based on countdown state
 * - Harvest animations when countdowns complete
 */
export function Garden({
  countdowns,
  featuredId,
  season: seasonOverride,
  nightMode = 'auto',
  showWeather = true,
  showBackground = true,
  layout = 'grid',
  plantSize = 'md',
  showTitles = true,
  animate = true,
  onPlantClick,
  onCountdownComplete,
  className,
}: GardenProps) {
  // Determine current season
  const season = useMemo(() => {
    return seasonOverride || getCurrentSeason();
  }, [seasonOverride]);

  // Determine time of day
  const timeOfDay = useMemo(() => getTimeOfDay(), []);

  // Check if night mode is active
  const isNight = useNightMode({
    mode: nightMode,
  });

  // Calculate plant state summary for weather
  const plantSummary = useMemo(() => {
    return getPlantStateSummary(countdowns);
  }, [countdowns]);

  // Calculate weather based on plant health
  const weather = useMemo(() => {
    return calculateWeather(plantSummary, season);
  }, [plantSummary, season]);

  // Get weather particles configuration
  const weatherParticles = useMemo(() => {
    return getWeatherParticles(weather, season);
  }, [weather, season]);

  // Get lightning configuration
  const lightningConfig = useMemo(() => {
    return getLightningConfig(weather);
  }, [weather]);

  // Harvest animation state
  const {
    isHarvesting,
    harvestPosition,
    harvestSeason,
    harvestPoints,
    triggerHarvest,
    completeHarvest,
  } = useHarvestAnimation();

  // Handle countdown completion
  const handlePlantZero = useCallback(
    (countdown: CountdownForPlant) => {
      // Trigger harvest animation
      triggerHarvest({
        position: { x: 50, y: 50 }, // Center - could be improved with actual position
        season: season.type,
        points: 10, // Base points - could be calculated based on countdown
      });

      // Call parent handler
      onCountdownComplete?.(countdown);
    },
    [triggerHarvest, season.type, onCountdownComplete]
  );

  // Render appropriate seasonal background
  const renderBackground = () => {
    if (!showBackground) return null;

    const bgProps = {
      animate,
      timeOfDay: isNight ? 'night' as const : timeOfDay,
    };

    switch (season.type) {
      case 'spring':
        return <SpringBackground {...bgProps} />;
      case 'summer':
        return <SummerBackground {...bgProps} />;
      case 'fall':
        return <FallBackground {...bgProps} />;
      case 'winter':
        return <WinterBackground {...bgProps} />;
      default:
        return <SummerBackground {...bgProps} />;
    }
  };

  // Content to render
  const gardenContent = (
    <>
      {/* Weather effects layer */}
      {showWeather && animate && (
        <WeatherEffect
          weather={weather}
          particles={weatherParticles}
          lightning={lightningConfig}
        />
      )}

      {/* Plants layer */}
      <div className="garden-plants relative z-10 p-4">
        <GardenLayout
          countdowns={countdowns}
          featuredId={featuredId}
          plantSize={plantSize}
          showTitles={showTitles}
          animate={animate}
          layout={layout}
          onPlantClick={onPlantClick}
          onPlantZero={handlePlantZero}
        />
      </div>

      {/* Harvest animation */}
      <HarvestAnimation
        active={isHarvesting}
        season={harvestSeason}
        points={harvestPoints}
        position={harvestPosition}
        onComplete={completeHarvest}
      />
    </>
  );

  return (
    <div
      className={cn(
        'garden relative w-full min-h-[400px] overflow-hidden rounded-xl',
        season.className,
        isNight && 'garden-night',
        className
      )}
    >
      {/* Background layer */}
      <div className="garden-background absolute inset-0">
        {renderBackground()}
      </div>

      {/* Night mode wrapper */}
      {isNight ? (
        <NightGarden active={true} fireflyCount={25}>
          {gardenContent}
        </NightGarden>
      ) : (
        <div className="relative w-full h-full">{gardenContent}</div>
      )}

      {/* Garden info overlay */}
      <div className="garden-info absolute bottom-2 left-2 flex items-center gap-2 text-xs text-white/70 bg-black/20 backdrop-blur-sm rounded-full px-3 py-1">
        <span>{season.name}</span>
        <span>-</span>
        <span>{weather.description}</span>
      </div>

      {/* Health summary badge */}
      {plantSummary.total > 0 && (
        <div className="garden-health absolute top-2 right-2 flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-full px-3 py-1 text-xs">
          {plantSummary.dangerCount > 0 && (
            <span className="text-red-500 font-medium">
              {plantSummary.dangerCount} overdue
            </span>
          )}
          {plantSummary.warningCount > 0 && plantSummary.dangerCount > 0 && (
            <span className="text-gray-400">|</span>
          )}
          {plantSummary.warningCount > 0 && (
            <span className="text-amber-500 font-medium">
              {plantSummary.warningCount} urgent
            </span>
          )}
          {plantSummary.healthyCount > 0 &&
            (plantSummary.dangerCount > 0 || plantSummary.warningCount > 0) && (
              <span className="text-gray-400">|</span>
            )}
          {plantSummary.healthyCount > 0 && (
            <span className="text-green-500 font-medium">
              {plantSummary.healthyCount} healthy
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Simplified garden for compact views
 */
export function CompactGarden({
  countdowns,
  className,
  onPlantClick,
}: {
  countdowns: CountdownForPlant[];
  className?: string;
  onPlantClick?: (countdown: CountdownForPlant) => void;
}) {
  const season = getCurrentSeason();

  return (
    <div
      className={cn(
        'compact-garden relative h-32 overflow-hidden rounded-lg',
        className
      )}
      style={{ background: season.backgroundGradient }}
    >
      <GardenLayout
        countdowns={countdowns.slice(0, 6)}
        plantSize="sm"
        showTitles={false}
        layout="rows"
        onPlantClick={onPlantClick}
      />
    </div>
  );
}

/**
 * Garden preview for settings/theme selection
 */
export function GardenPreview({
  season,
  isNight = false,
  className,
}: {
  season: Season;
  isNight?: boolean;
  className?: string;
}) {
  // Create mock countdowns for preview
  const mockCountdowns: CountdownForPlant[] = useMemo(
    () => [
      {
        id: '1',
        title: 'Example',
        targetDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        isCompleted: false,
        isPinned: false,
      },
      {
        id: '2',
        title: 'Urgent',
        targetDate: new Date(Date.now() + 12 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
        isCompleted: false,
        isPinned: false,
      },
      {
        id: '3',
        title: 'New',
        targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 30 * 60 * 1000),
        isCompleted: false,
        isPinned: true,
      },
    ],
    []
  );

  return (
    <Garden
      countdowns={mockCountdowns}
      season={season}
      nightMode={isNight}
      layout="rows"
      plantSize="sm"
      showTitles={false}
      showWeather={false}
      className={cn('h-48', className)}
    />
  );
}
