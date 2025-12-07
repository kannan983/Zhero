'use client';

import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { FirefliesCSS } from './effects/fireflies';

export interface NightGardenProps {
  /** Whether night mode is active */
  active?: boolean;
  /** Firefly count */
  fireflyCount?: number;
  /** Show stars */
  showStars?: boolean;
  /** Moon phase (0-1, 0=new, 0.5=full) */
  moonPhase?: number;
  /** Additional CSS classes */
  className?: string;
  /** Children to render */
  children?: React.ReactNode;
}

/**
 * Night Garden Mode Component
 *
 * Features:
 * - Dark starry sky background
 * - Bioluminescent glowing plants
 * - Floating fireflies animation
 * - Moon visible
 */
export function NightGarden({
  active = true,
  fireflyCount = 20,
  showStars = true,
  moonPhase = 0.5,
  className,
  children,
}: NightGardenProps) {
  // Generate star positions (memoized for performance)
  const stars = useMemo(() => {
    if (!showStars) return [];

    return [...Array(60)].map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 60,
      size: 1 + Math.random() * 2,
      opacity: 0.3 + Math.random() * 0.7,
      twinkleDelay: Math.random() * 5,
      twinkleDuration: 2 + Math.random() * 3,
    }));
  }, [showStars]);

  // Calculate moon appearance based on phase
  const moonStyle = useMemo(() => {
    const illumination = Math.abs(moonPhase - 0.5) * 2; // 0 at new/full, 1 at quarters
    const isWaxing = moonPhase < 0.5;

    return {
      // Full moon at phase 0.5
      clipPath: moonPhase === 0.5
        ? 'none'
        : `inset(0 ${isWaxing ? (1 - moonPhase * 2) * 50 : 0}% 0 ${!isWaxing ? ((moonPhase - 0.5) * 2) * 50 : 0}%)`,
    };
  }, [moonPhase]);

  if (!active) {
    return <>{children}</>;
  }

  return (
    <div
      className={cn(
        'night-garden relative w-full h-full overflow-hidden',
        'bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-800',
        className
      )}
    >
      {/* Starfield */}
      {showStars && (
        <div className="stars absolute inset-0 pointer-events-none">
          {stars.map((star) => (
            <div
              key={star.id}
              className="star absolute rounded-full bg-white"
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                opacity: star.opacity,
                animation: `twinkle ${star.twinkleDuration}s ease-in-out infinite ${star.twinkleDelay}s`,
              }}
            />
          ))}

          {/* Shooting star (rare) */}
          <div
            className="shooting-star absolute w-1 h-1 bg-white rounded-full"
            style={{
              left: '80%',
              top: '10%',
              boxShadow: '0 0 6px 2px white',
              animation: 'shooting-star 8s linear infinite 10s',
            }}
          />
        </div>
      )}

      {/* Moon */}
      <div className="moon absolute top-8 right-12 pointer-events-none">
        <div
          className="w-16 h-16 rounded-full bg-gray-100 relative"
          style={{
            boxShadow: '0 0 40px 15px rgba(226, 232, 240, 0.3)',
          }}
        >
          {/* Moon surface details */}
          <div className="absolute top-3 left-4 w-3 h-3 rounded-full bg-gray-200 opacity-30" />
          <div className="absolute top-7 left-8 w-2 h-2 rounded-full bg-gray-200 opacity-25" />
          <div className="absolute top-5 left-2 w-1.5 h-1.5 rounded-full bg-gray-200 opacity-20" />

          {/* Moon phase shadow */}
          {moonPhase !== 0.5 && (
            <div
              className="absolute inset-0 rounded-full bg-slate-900"
              style={moonStyle}
            />
          )}
        </div>

        {/* Moon glow */}
        <div
          className="absolute inset-0 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(226, 232, 240, 0.5) 0%, transparent 70%)',
            transform: 'scale(2)',
          }}
        />
      </div>

      {/* Aurora effect (subtle) */}
      <div className="aurora absolute inset-x-0 top-0 h-1/3 pointer-events-none opacity-20">
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(34, 197, 94, 0.2) 30%, rgba(59, 130, 246, 0.15) 50%, rgba(168, 85, 247, 0.1) 70%, transparent 100%)',
            animation: 'aurora-wave 15s ease-in-out infinite',
          }}
        />
      </div>

      {/* Fireflies */}
      <FirefliesCSS
        count={fireflyCount}
        color="#fef3c7"
        active={true}
      />

      {/* Ground mist */}
      <div
        className="mist absolute inset-x-0 bottom-0 h-24 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(100, 116, 139, 0.2) 60%, rgba(71, 85, 105, 0.3) 100%)',
          animation: 'mist-drift 20s ease-in-out infinite',
        }}
      />

      {/* Bioluminescent overlay for plants */}
      <div className="bioluminescent-layer absolute inset-0 pointer-events-none mix-blend-screen opacity-30">
        {/* This creates a glow effect on green elements */}
      </div>

      {/* Content with night styling */}
      <div
        className="relative z-10 w-full h-full night-garden-content"
        style={{
          // Add subtle glow to plant elements
          filter: 'drop-shadow(0 0 8px rgba(74, 222, 128, 0.3))',
        }}
      >
        {children}
      </div>

      {/* Vignette effect */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 40%, rgba(15, 23, 42, 0.4) 100%)',
        }}
      />
    </div>
  );
}

/**
 * Hook to determine if night mode should be active
 */
export function useNightMode(
  options: {
    /** Manual override (true/false), or 'auto' for time-based */
    mode?: boolean | 'auto';
    /** Start hour for night (24h format) */
    nightStart?: number;
    /** End hour for night (24h format) */
    nightEnd?: number;
  } = {}
): boolean {
  const { mode = 'auto', nightStart = 19, nightEnd = 6 } = options;

  const [isNight, setIsNight] = React.useState(() => {
    if (typeof mode === 'boolean') return mode;
    const hour = new Date().getHours();
    return hour >= nightStart || hour < nightEnd;
  });

  React.useEffect(() => {
    if (typeof mode === 'boolean') {
      setIsNight(mode);
      return;
    }

    const checkTime = () => {
      const hour = new Date().getHours();
      setIsNight(hour >= nightStart || hour < nightEnd);
    };

    checkTime();
    const interval = setInterval(checkTime, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [mode, nightStart, nightEnd]);

  return isNight;
}

/**
 * Night sky background (standalone, without fireflies)
 */
export function NightSky({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'night-sky relative w-full h-full',
        'bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-800',
        className
      )}
    >
      {/* Stars */}
      {[...Array(40)].map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 bg-white rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 50}%`,
            opacity: 0.3 + Math.random() * 0.7,
            animation: `twinkle ${2 + Math.random() * 2}s ease-in-out infinite ${Math.random() * 2}s`,
          }}
        />
      ))}

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
