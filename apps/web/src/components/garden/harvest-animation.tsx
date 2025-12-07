'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { SeasonalFruit, HeroPointsDisplay } from './fruits';
import { SparkleBurst } from './effects/particles';
import type { SeasonType } from '@/lib/garden';

export interface HarvestAnimationProps {
  /** Whether the harvest animation is active */
  active: boolean;
  /** Season for the harvest fruit */
  season: SeasonType;
  /** Hero points earned */
  points?: number;
  /** Position of the harvest (relative to container) */
  position?: { x: number; y: number };
  /** Callback when animation completes */
  onComplete?: () => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Harvest animation phases
 */
type HarvestPhase = 'idle' | 'glow' | 'transform' | 'float' | 'complete';

/**
 * Harvest Animation Component
 *
 * Animation sequence:
 * 1. Plant glows golden (0.5s)
 * 2. Transforms into fruit (1s)
 * 3. Floats upward with sparkles (0.5s)
 * 4. Shows Hero Points earned
 */
export function HarvestAnimation({
  active,
  season,
  points = 10,
  position = { x: 50, y: 50 },
  onComplete,
  className,
}: HarvestAnimationProps) {
  const [phase, setPhase] = useState<HarvestPhase>('idle');
  const [showSparkles, setShowSparkles] = useState(false);
  const [showPoints, setShowPoints] = useState(false);

  // Reset when not active
  useEffect(() => {
    if (!active) {
      setPhase('idle');
      setShowSparkles(false);
      setShowPoints(false);
    }
  }, [active]);

  // Run animation sequence
  useEffect(() => {
    if (!active) return;

    // Phase 1: Glow (0.5s)
    setPhase('glow');

    const glowTimer = setTimeout(() => {
      // Phase 2: Transform (1s)
      setPhase('transform');
      setShowSparkles(true);
    }, 500);

    const transformTimer = setTimeout(() => {
      // Phase 3: Float (0.5s)
      setPhase('float');
    }, 1500);

    const floatTimer = setTimeout(() => {
      // Phase 4: Show points
      setShowPoints(true);
    }, 1800);

    const completeTimer = setTimeout(() => {
      // Phase 5: Complete
      setPhase('complete');
      onComplete?.();
    }, 3000);

    return () => {
      clearTimeout(glowTimer);
      clearTimeout(transformTimer);
      clearTimeout(floatTimer);
      clearTimeout(completeTimer);
    };
  }, [active, onComplete]);

  if (!active && phase === 'idle') return null;

  return (
    <div
      className={cn(
        'harvest-animation absolute pointer-events-none z-50',
        className
      )}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      {/* Glow effect */}
      {phase === 'glow' && (
        <div
          className="glow-effect absolute inset-0 rounded-full animate-harvest-glow"
          style={{
            width: '80px',
            height: '80px',
            background: 'radial-gradient(circle, rgba(251, 191, 36, 0.8) 0%, transparent 70%)',
            transform: 'translate(-50%, -50%)',
          }}
        />
      )}

      {/* Fruit appearing and floating */}
      {(phase === 'transform' || phase === 'float' || phase === 'complete') && (
        <div
          className={cn(
            'fruit-container transition-all duration-500',
            phase === 'transform' && 'animate-harvest-appear',
            phase === 'float' && 'animate-harvest-float',
            phase === 'complete' && 'opacity-0'
          )}
        >
          <SeasonalFruit season={season} size={48} animate={true} />
        </div>
      )}

      {/* Sparkle effects */}
      {showSparkles && (
        <div className="sparkles absolute inset-0">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="sparkle absolute w-2 h-2 bg-yellow-400 rounded-full animate-sparkle-burst"
              style={{
                '--angle': `${i * 45}deg`,
                '--distance': `${40 + Math.random() * 20}px`,
                left: '50%',
                top: '50%',
                boxShadow: '0 0 8px 2px rgba(251, 191, 36, 0.8)',
              } as React.CSSProperties}
            />
          ))}
        </div>
      )}

      {/* Hero Points display */}
      {showPoints && (
        <div
          className="points-display absolute animate-points-appear"
          style={{
            top: '-60px',
            left: '50%',
            transform: 'translateX(-50%)',
          }}
        >
          <HeroPointsDisplay points={points} season={season} animate={true} />
        </div>
      )}

      {/* Floating particles */}
      {phase === 'float' && (
        <div className="float-particles absolute inset-0">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="particle absolute w-1 h-1 bg-yellow-300 rounded-full opacity-60"
              style={{
                left: `${30 + Math.random() * 40}%`,
                bottom: '0',
                animation: `float-up 1s ease-out ${i * 0.1}s forwards`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Hook to manage harvest animation state
 */
export function useHarvestAnimation() {
  const [isHarvesting, setIsHarvesting] = useState(false);
  const [harvestPosition, setHarvestPosition] = useState({ x: 50, y: 50 });
  const [harvestSeason, setHarvestSeason] = useState<SeasonType>('summer');
  const [harvestPoints, setHarvestPoints] = useState(10);

  const triggerHarvest = useCallback(
    (options: {
      position?: { x: number; y: number };
      season?: SeasonType;
      points?: number;
    }) => {
      if (options.position) setHarvestPosition(options.position);
      if (options.season) setHarvestSeason(options.season);
      if (options.points) setHarvestPoints(options.points);
      setIsHarvesting(true);
    },
    []
  );

  const completeHarvest = useCallback(() => {
    setIsHarvesting(false);
  }, []);

  return {
    isHarvesting,
    harvestPosition,
    harvestSeason,
    harvestPoints,
    triggerHarvest,
    completeHarvest,
  };
}

/**
 * Batch harvest animation for multiple plants
 */
export function BatchHarvestAnimation({
  harvests,
  onAllComplete,
}: {
  harvests: Array<{
    id: string;
    position: { x: number; y: number };
    season: SeasonType;
    points: number;
  }>;
  onAllComplete?: () => void;
}) {
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    if (completedCount === harvests.length && harvests.length > 0) {
      onAllComplete?.();
    }
  }, [completedCount, harvests.length, onAllComplete]);

  const handleComplete = useCallback(() => {
    setCompletedCount((c) => c + 1);
  }, []);

  return (
    <>
      {harvests.map((harvest, index) => (
        <HarvestAnimation
          key={harvest.id}
          active={true}
          season={harvest.season}
          points={harvest.points}
          position={harvest.position}
          onComplete={handleComplete}
          className={`harvest-delay-${index}`}
          // Stagger the animations
        />
      ))}
    </>
  );
}

/**
 * Simple celebration burst for quick feedback
 */
export function QuickCelebration({
  x,
  y,
  color = '#fbbf24',
  onComplete,
}: {
  x: number;
  y: number;
  color?: string;
  onComplete?: () => void;
}) {
  return <SparkleBurst x={x} y={y} color={color} count={8} onComplete={onComplete} />;
}
