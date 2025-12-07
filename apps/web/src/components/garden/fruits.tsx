'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { SeasonType } from '@/lib/garden';

export interface FruitProps {
  /** Season determines the fruit type */
  season: SeasonType;
  /** Size of the fruit */
  size?: number;
  /** Whether to animate */
  animate?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Cherry fruit for Spring
 */
export function CherryFruit({
  size = 32,
  animate = true,
  className,
}: Omit<FruitProps, 'season'>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('fruit fruit-cherry', className)}
      role="img"
      aria-label="Cherry"
    >
      {/* Stem */}
      <path
        d="M16 4 Q14 8 12 12 M16 4 Q18 8 20 12"
        stroke="#166534"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Leaf */}
      <path
        d="M16 4 Q20 2 22 4 Q20 6 16 4"
        fill="#22c55e"
      />
      {/* Left cherry */}
      <circle cx="12" cy="18" r="8" fill="#dc2626" />
      <circle cx="10" cy="16" r="2" fill="white" opacity="0.4" />
      {/* Right cherry */}
      <circle cx="22" cy="20" r="7" fill="#ef4444" />
      <circle cx="20" cy="18" r="1.5" fill="white" opacity="0.4" />
      {animate && (
        <animateTransform
          attributeName="transform"
          type="rotate"
          values="-5 16 16;5 16 16;-5 16 16"
          dur="2s"
          repeatCount="indefinite"
        />
      )}
    </svg>
  );
}

/**
 * Apple fruit for Summer
 */
export function AppleFruit({
  size = 32,
  animate = true,
  className,
}: Omit<FruitProps, 'season'>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('fruit fruit-apple', className)}
      role="img"
      aria-label="Apple"
    >
      {/* Stem */}
      <path
        d="M16 5 L16 8"
        stroke="#78350f"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Leaf */}
      <path
        d="M16 6 Q20 4 22 6 Q20 8 16 6"
        fill="#22c55e"
      />
      {/* Apple body */}
      <path
        d="M16 8 Q8 8 6 16 Q4 24 10 28 Q14 30 16 28 Q18 30 22 28 Q28 24 26 16 Q24 8 16 8"
        fill="#ef4444"
      />
      {/* Highlight */}
      <ellipse cx="12" cy="14" rx="3" ry="4" fill="white" opacity="0.3" />
      {/* Dimple at top */}
      <path
        d="M14 9 Q16 10 18 9"
        stroke="#b91c1c"
        strokeWidth="1"
        fill="none"
      />
      {animate && (
        <animateTransform
          attributeName="transform"
          type="scale"
          values="1;1.05;1"
          dur="2s"
          repeatCount="indefinite"
        />
      )}
    </svg>
  );
}

/**
 * Pumpkin fruit for Fall
 */
export function PumpkinFruit({
  size = 32,
  animate = true,
  className,
}: Omit<FruitProps, 'season'>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('fruit fruit-pumpkin', className)}
      role="img"
      aria-label="Pumpkin"
    >
      {/* Stem */}
      <path
        d="M16 4 L16 8"
        stroke="#166534"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Pumpkin segments */}
      <ellipse cx="10" cy="18" rx="6" ry="10" fill="#f97316" />
      <ellipse cx="16" cy="18" rx="6" ry="11" fill="#fb923c" />
      <ellipse cx="22" cy="18" rx="6" ry="10" fill="#f97316" />
      {/* Ridges */}
      <path
        d="M10 10 Q10 18 10 26"
        stroke="#ea580c"
        strokeWidth="0.5"
        opacity="0.5"
      />
      <path
        d="M22 10 Q22 18 22 26"
        stroke="#ea580c"
        strokeWidth="0.5"
        opacity="0.5"
      />
      {/* Highlight */}
      <ellipse cx="12" cy="14" rx="2" ry="3" fill="white" opacity="0.2" />
      {animate && (
        <animateTransform
          attributeName="transform"
          type="rotate"
          values="-3 16 18;3 16 18;-3 16 18"
          dur="3s"
          repeatCount="indefinite"
        />
      )}
    </svg>
  );
}

/**
 * Gift box for Winter
 */
export function GiftFruit({
  size = 32,
  animate = true,
  className,
}: Omit<FruitProps, 'season'>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('fruit fruit-gift', className)}
      role="img"
      aria-label="Gift"
    >
      {/* Ribbon bow */}
      <path
        d="M16 8 Q12 4 10 6 Q8 8 12 10 L16 8 L20 10 Q24 8 22 6 Q20 4 16 8"
        fill="#dc2626"
      />
      {/* Ribbon center */}
      <circle cx="16" cy="8" r="2" fill="#fbbf24" />
      {/* Box lid */}
      <rect x="6" y="10" width="20" height="4" rx="1" fill="#22c55e" />
      {/* Box body */}
      <rect x="8" y="14" width="16" height="14" rx="1" fill="#16a34a" />
      {/* Vertical ribbon */}
      <rect x="14" y="10" width="4" height="18" fill="#dc2626" />
      {/* Horizontal ribbon */}
      <rect x="8" y="18" width="16" height="4" fill="#dc2626" />
      {/* Highlights */}
      <rect x="10" y="16" width="3" height="4" fill="white" opacity="0.2" />
      {animate && (
        <>
          <animateTransform
            attributeName="transform"
            type="scale"
            values="1;1.1;1"
            dur="1.5s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="1;0.9;1"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </>
      )}
    </svg>
  );
}

/**
 * Seasonal fruit component that renders the appropriate fruit
 */
export function SeasonalFruit({
  season,
  size = 32,
  animate = true,
  className,
}: FruitProps) {
  const props = { size, animate, className };

  switch (season) {
    case 'spring':
      return <CherryFruit {...props} />;
    case 'summer':
      return <AppleFruit {...props} />;
    case 'fall':
      return <PumpkinFruit {...props} />;
    case 'winter':
      return <GiftFruit {...props} />;
    default:
      return <AppleFruit {...props} />;
  }
}

/**
 * Hero Points display with fruit icon
 */
export function HeroPointsDisplay({
  points,
  season,
  animate = true,
  className,
}: {
  points: number;
  season: SeasonType;
  animate?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'hero-points-display flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-lg',
        className
      )}
    >
      <SeasonalFruit season={season} size={24} animate={animate} />
      <span className="font-bold text-lg text-amber-600">+{points}</span>
      <span className="text-sm text-gray-600">HP</span>
    </div>
  );
}
