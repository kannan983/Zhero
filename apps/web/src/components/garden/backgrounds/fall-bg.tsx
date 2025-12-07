'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface FallBackgroundProps {
  /** Whether to show animated elements */
  animate?: boolean;
  /** Time of day for lighting */
  timeOfDay?: 'dawn' | 'day' | 'dusk' | 'night';
  /** Additional CSS classes */
  className?: string;
  /** Children to render on top */
  children?: React.ReactNode;
}

/**
 * Fall season background with maple trees
 * Features warm orange gradients, falling leaves, and misty atmosphere
 */
export function FallBackground({
  animate = true,
  timeOfDay = 'day',
  className,
  children,
}: FallBackgroundProps) {
  const getGradient = () => {
    switch (timeOfDay) {
      case 'dawn':
        return 'linear-gradient(180deg, #fff7ed 0%, #fed7aa 30%, #fdba74 70%, #fb923c 100%)';
      case 'dusk':
        return 'linear-gradient(180deg, #fed7aa 0%, #f97316 30%, #dc2626 70%, #991b1b 100%)';
      case 'night':
        return 'linear-gradient(180deg, #1c1917 0%, #292524 40%, #44403c 80%, #57534e 100%)';
      default:
        return 'linear-gradient(180deg, #fed7aa 0%, #fb923c 50%, #ea580c 100%)';
    }
  };

  const leafColors = timeOfDay === 'night'
    ? ['#78350f', '#92400e', '#a16207', '#854d0e']
    : ['#f97316', '#ea580c', '#dc2626', '#fbbf24', '#f59e0b'];

  return (
    <div
      className={cn(
        'fall-background relative w-full h-full overflow-hidden',
        className
      )}
      style={{ background: getGradient() }}
    >
      {/* Sun/Moon */}
      {timeOfDay !== 'night' ? (
        <div
          className={cn(
            'absolute rounded-full',
            timeOfDay === 'dawn' && 'top-1/4 right-1/4 w-16 h-16 bg-amber-300 opacity-70',
            timeOfDay === 'day' && 'top-10 right-1/4 w-18 h-18 bg-orange-300 opacity-80',
            timeOfDay === 'dusk' && 'bottom-1/3 left-1/4 w-24 h-24 bg-red-500 opacity-60'
          )}
          style={{
            width: timeOfDay === 'day' ? '72px' : undefined,
            height: timeOfDay === 'day' ? '72px' : undefined,
            boxShadow: '0 0 50px 15px rgba(251, 146, 60, 0.3)',
          }}
        />
      ) : (
        <>
          {/* Stars */}
          <div className="stars absolute inset-0">
            {[...Array(25)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-amber-100 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 50}%`,
                  opacity: 0.3 + Math.random() * 0.5,
                  animation: animate
                    ? `twinkle ${2 + Math.random() * 2}s ease-in-out infinite ${Math.random() * 2}s`
                    : 'none',
                }}
              />
            ))}
          </div>
          {/* Moon */}
          <div
            className="absolute top-12 right-16 w-14 h-14 rounded-full bg-amber-100"
            style={{ boxShadow: '0 0 20px 5px rgba(254, 243, 199, 0.2)' }}
          />
        </>
      )}

      {/* Mist/fog layer */}
      <div
        className="absolute inset-x-0 bottom-1/4 h-1/3 pointer-events-none"
        style={{
          background:
            timeOfDay === 'night'
              ? 'linear-gradient(180deg, transparent 0%, rgba(68, 64, 60, 0.3) 50%, transparent 100%)'
              : 'linear-gradient(180deg, transparent 0%, rgba(254, 215, 170, 0.4) 50%, transparent 100%)',
          animation: animate ? 'mist-drift 10s ease-in-out infinite' : 'none',
        }}
      />

      {/* Maple trees silhouette - left */}
      <svg
        className="absolute bottom-0 left-0 w-1/3 h-2/5 opacity-40"
        viewBox="0 0 100 120"
        preserveAspectRatio="xMinYMax meet"
      >
        {/* Tree trunk */}
        <path
          d="M20 120 L20 70 Q15 65 20 60 Q25 55 20 50"
          stroke={timeOfDay === 'night' ? '#292524' : '#78350f'}
          strokeWidth="4"
          fill="none"
        />
        {/* Foliage clusters */}
        <circle cx="20" cy="45" r="20" fill={leafColors[0]} opacity="0.7" />
        <circle cx="10" cy="55" r="15" fill={leafColors[1]} opacity="0.6" />
        <circle cx="30" cy="50" r="18" fill={leafColors[2]} opacity="0.5" />
        <circle cx="15" cy="35" r="12" fill={leafColors[3]} opacity="0.4" />
      </svg>

      {/* Maple trees silhouette - right */}
      <svg
        className="absolute bottom-0 right-0 w-1/4 h-1/3 opacity-30"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMaxYMax meet"
      >
        <path
          d="M80 100 L80 60 Q85 55 80 50"
          stroke={timeOfDay === 'night' ? '#292524' : '#78350f'}
          strokeWidth="3"
          fill="none"
        />
        <circle cx="80" cy="45" r="15" fill={leafColors[1]} opacity="0.6" />
        <circle cx="70" cy="50" r="12" fill={leafColors[2]} opacity="0.5" />
        <circle cx="88" cy="48" r="10" fill={leafColors[3]} opacity="0.4" />
      </svg>

      {/* Falling leaves */}
      {animate && (
        <div className="falling-leaves absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => {
            const color = leafColors[i % leafColors.length];
            const size = 10 + Math.random() * 10;

            return (
              <svg
                key={i}
                className="leaf absolute"
                width={size}
                height={size}
                viewBox="0 0 20 20"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: '-20px',
                  animation: `leaf-fall ${8 + Math.random() * 8}s linear infinite ${Math.random() * 8}s`,
                }}
              >
                {/* Maple leaf shape */}
                <path
                  d="M10 0 L12 5 L18 5 L14 9 L16 15 L10 12 L4 15 L6 9 L2 5 L8 5 Z"
                  fill={color}
                  opacity="0.8"
                >
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    values="0 10 10;180 10 10;360 10 10"
                    dur={`${3 + Math.random() * 2}s`}
                    repeatCount="indefinite"
                  />
                </path>
              </svg>
            );
          })}
        </div>
      )}

      {/* Ground with fallen leaves texture */}
      <div
        className="absolute bottom-0 left-0 right-0 h-16"
        style={{
          background:
            timeOfDay === 'night'
              ? 'linear-gradient(180deg, transparent 0%, #292524 100%)'
              : 'linear-gradient(180deg, transparent 0%, #92400e 100%)',
          opacity: 0.7,
        }}
      />

      {/* Scattered ground leaves */}
      <div className="absolute bottom-0 left-0 right-0 h-8 overflow-hidden opacity-40">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute bottom-0 rounded-full"
            style={{
              left: `${i * 3.5}%`,
              width: `${6 + Math.random() * 6}px`,
              height: `${4 + Math.random() * 4}px`,
              backgroundColor: leafColors[i % leafColors.length],
              transform: `rotate(${Math.random() * 360}deg)`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
}
