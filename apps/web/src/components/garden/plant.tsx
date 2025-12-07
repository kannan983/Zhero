'use client';

import React, { useMemo, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { useCountdown, type TimeLeft } from '@/hooks/use-countdown';
import {
  calculatePlantState,
  type PlantState,
  type CountdownForPlant,
  PLANT_COLORS,
} from '@/lib/garden';
import { PlantSeed } from './plant-seed';
import { PlantSprout } from './plant-sprout';
import { PlantGrowing } from './plant-growing';
import { PlantBlooming } from './plant-blooming';
import { PlantWilting } from './plant-wilting';

export interface PlantProps {
  /** Countdown data */
  countdown: CountdownForPlant;
  /** Size of the plant (width, height auto-scales) */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Whether to show the title label */
  showTitle?: boolean;
  /** Whether to enable animations */
  animate?: boolean;
  /** Whether this is the featured/pinned plant */
  featured?: boolean;
  /** Click handler for plant interaction */
  onClick?: (countdown: CountdownForPlant) => void;
  /** Callback when plant reaches zero */
  onZero?: (countdown: CountdownForPlant) => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Size configurations
 */
const SIZE_MAP = {
  sm: 48,
  md: 64,
  lg: 96,
  xl: 128,
} as const;

/**
 * Plant component that renders the appropriate plant SVG
 * based on countdown state
 */
export function Plant({
  countdown,
  size = 'md',
  showTitle = true,
  animate = true,
  featured = false,
  onClick,
  onZero,
  className,
}: PlantProps) {
  // Handle the onZero callback
  const handleZero = useCallback(() => {
    onZero?.(countdown);
  }, [countdown, onZero]);

  // Get the time left from the countdown hook
  const timeLeft = useCountdown(countdown.targetDate, countdown.createdAt, {
    onZero: handleZero,
  });

  // Calculate plant state based on countdown
  const plantState = useMemo(
    () => calculatePlantState(countdown, timeLeft),
    [countdown, timeLeft]
  );

  // Get the numeric size
  const sizeValue = SIZE_MAP[size];

  // Render the appropriate plant SVG
  const renderPlant = () => {
    const commonProps = {
      size: sizeValue,
      color: plantState.color,
      animate,
    };

    switch (plantState.type) {
      case 'seed':
        return <PlantSeed {...commonProps} />;
      case 'sprout':
        return <PlantSprout {...commonProps} />;
      case 'growing':
        return <PlantGrowing {...commonProps} />;
      case 'blooming':
        return <PlantBlooming {...commonProps} />;
      case 'wilting':
        return (
          <PlantWilting
            {...commonProps}
            healthPercentage={plantState.healthPercentage}
          />
        );
      default:
        return <PlantGrowing {...commonProps} />;
    }
  };

  // Format the time display
  const formatTimeDisplay = (tl: TimeLeft): string => {
    const prefix = tl.isExpired ? 'T+' : 'T-';
    if (tl.days > 0) {
      return `${prefix}${tl.days}d ${tl.hours}h`;
    }
    if (tl.hours > 0) {
      return `${prefix}${tl.hours}h ${tl.minutes}m`;
    }
    return `${prefix}${tl.minutes}m ${tl.seconds}s`;
  };

  return (
    <div
      className={cn(
        'plant-container relative flex flex-col items-center',
        featured && 'plant-featured scale-125 z-10',
        countdown.isPinned && 'plant-pinned',
        onClick && 'cursor-pointer hover:scale-105 transition-transform',
        className
      )}
      onClick={() => onClick?.(countdown)}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick(countdown);
        }
      }}
      aria-label={`${countdown.title} - ${plantState.label}: ${plantState.description}`}
    >
      {/* Plant SVG */}
      <div className="plant-visual">{renderPlant()}</div>

      {/* Title and time display */}
      {showTitle && (
        <div className="plant-info mt-2 text-center max-w-full">
          <div
            className="plant-title text-sm font-medium truncate"
            title={countdown.title}
          >
            {countdown.title}
          </div>
          <div
            className={cn(
              'plant-time text-xs font-mono',
              plantState.type === 'wilting' && 'text-red-500',
              plantState.type === 'blooming' && 'text-amber-500',
              plantState.type !== 'wilting' &&
                plantState.type !== 'blooming' &&
                'text-gray-500'
            )}
          >
            {formatTimeDisplay(timeLeft)}
          </div>
        </div>
      )}

      {/* Pinned indicator */}
      {countdown.isPinned && (
        <div className="plant-pin absolute -top-2 -right-2 text-lg" title="Pinned">
          📌
        </div>
      )}
    </div>
  );
}

/**
 * Memoized plant for performance with many plants
 */
export const MemoizedPlant = React.memo(Plant, (prevProps, nextProps) => {
  // Only re-render if these change
  return (
    prevProps.countdown.id === nextProps.countdown.id &&
    prevProps.countdown.targetDate.getTime() ===
      nextProps.countdown.targetDate.getTime() &&
    prevProps.countdown.isPinned === nextProps.countdown.isPinned &&
    prevProps.size === nextProps.size &&
    prevProps.animate === nextProps.animate &&
    prevProps.featured === nextProps.featured &&
    prevProps.showTitle === nextProps.showTitle
  );
});

MemoizedPlant.displayName = 'MemoizedPlant';

/**
 * Static plant preview (no animation or live updates)
 */
export function PlantPreview({
  state,
  size = 'md',
}: {
  state: PlantState;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const sizeValue = SIZE_MAP[size];

  const commonProps = {
    size: sizeValue,
    color: state.color,
    animate: false,
  };

  switch (state.type) {
    case 'seed':
      return <PlantSeed {...commonProps} />;
    case 'sprout':
      return <PlantSprout {...commonProps} />;
    case 'growing':
      return <PlantGrowing {...commonProps} />;
    case 'blooming':
      return <PlantBlooming {...commonProps} />;
    case 'wilting':
      return (
        <PlantWilting
          {...commonProps}
          healthPercentage={state.healthPercentage}
        />
      );
    default:
      return <PlantGrowing {...commonProps} />;
  }
}
