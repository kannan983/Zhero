'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface SpringBackgroundProps {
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
 * Spring season background with cherry blossoms
 * Features pink gradients, floating petals, and soft lighting
 */
export function SpringBackground({
  animate = true,
  timeOfDay = 'day',
  className,
  children,
}: SpringBackgroundProps) {
  const getGradient = () => {
    switch (timeOfDay) {
      case 'dawn':
        return 'linear-gradient(180deg, #fdf4ff 0%, #fce7f3 30%, #fbcfe8 70%, #f9a8d4 100%)';
      case 'dusk':
        return 'linear-gradient(180deg, #fdf2f8 0%, #f5d0fe 40%, #d946ef 80%, #a855f7 100%)';
      case 'night':
        return 'linear-gradient(180deg, #1e1b4b 0%, #312e81 40%, #3730a3 80%, #4338ca 100%)';
      default:
        return 'linear-gradient(180deg, #fce7f3 0%, #fbcfe8 50%, #f9a8d4 100%)';
    }
  };

  return (
    <div
      className={cn(
        'spring-background relative w-full h-full overflow-hidden',
        className
      )}
      style={{ background: getGradient() }}
    >
      {/* Sun/Moon */}
      {timeOfDay !== 'night' && (
        <div
          className={cn(
            'absolute rounded-full',
            timeOfDay === 'dawn' && 'top-1/4 right-1/4 w-16 h-16 bg-amber-200 opacity-80',
            timeOfDay === 'day' && 'top-8 right-8 w-20 h-20 bg-yellow-300 opacity-90',
            timeOfDay === 'dusk' && 'bottom-1/4 left-1/4 w-24 h-24 bg-orange-400 opacity-70'
          )}
          style={{
            boxShadow:
              timeOfDay === 'day'
                ? '0 0 60px 20px rgba(253, 224, 71, 0.4)'
                : '0 0 40px 10px rgba(251, 191, 36, 0.3)',
          }}
        />
      )}

      {/* Stars for night */}
      {timeOfDay === 'night' && (
        <div className="stars absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 60}%`,
                opacity: 0.3 + Math.random() * 0.7,
                animation: animate
                  ? `twinkle ${2 + Math.random() * 2}s ease-in-out infinite ${Math.random() * 2}s`
                  : 'none',
              }}
            />
          ))}
          {/* Moon */}
          <div
            className="absolute top-12 right-16 w-16 h-16 rounded-full bg-gray-100"
            style={{
              boxShadow: '0 0 30px 10px rgba(226, 232, 240, 0.3)',
            }}
          >
            <div className="absolute top-2 left-3 w-4 h-4 rounded-full bg-gray-200 opacity-30" />
            <div className="absolute top-6 left-8 w-2 h-2 rounded-full bg-gray-200 opacity-20" />
          </div>
        </div>
      )}

      {/* Cherry blossom trees silhouette */}
      <svg
        className="absolute bottom-0 left-0 w-1/3 h-1/3 opacity-30"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMinYMax meet"
      >
        <path
          d="M10 100 L10 60 Q5 55 10 50 Q15 45 10 40 Q20 35 15 30 Q25 25 20 20 Q30 15 25 10 Q35 5 30 0"
          stroke={timeOfDay === 'night' ? '#6b21a8' : '#be185d'}
          strokeWidth="2"
          fill="none"
        />
        <circle cx="25" cy="15" r="15" fill={timeOfDay === 'night' ? '#7c3aed' : '#f472b6'} opacity="0.5" />
        <circle cx="15" cy="25" r="12" fill={timeOfDay === 'night' ? '#8b5cf6' : '#f9a8d4'} opacity="0.4" />
        <circle cx="35" cy="20" r="10" fill={timeOfDay === 'night' ? '#a78bfa' : '#fce7f3'} opacity="0.3" />
      </svg>

      {/* Right tree */}
      <svg
        className="absolute bottom-0 right-0 w-1/4 h-1/4 opacity-20"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMaxYMax meet"
      >
        <path
          d="M90 100 L90 70 Q95 65 90 60 Q85 55 90 50 Q80 45 85 40"
          stroke={timeOfDay === 'night' ? '#6b21a8' : '#be185d'}
          strokeWidth="2"
          fill="none"
        />
        <circle cx="85" cy="35" r="12" fill={timeOfDay === 'night' ? '#7c3aed' : '#f472b6'} opacity="0.4" />
      </svg>

      {/* Floating cherry blossom petals */}
      {animate && (
        <div className="petals absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="petal absolute"
              style={{
                left: `${Math.random() * 100}%`,
                top: '-20px',
                width: `${8 + Math.random() * 8}px`,
                height: `${8 + Math.random() * 8}px`,
                background:
                  timeOfDay === 'night'
                    ? 'radial-gradient(ellipse, #a78bfa 0%, #7c3aed 100%)'
                    : 'radial-gradient(ellipse, #fce7f3 0%, #f9a8d4 100%)',
                borderRadius: '50% 0 50% 50%',
                opacity: 0.7,
                animation: `petal-fall ${8 + Math.random() * 8}s linear infinite ${Math.random() * 8}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Ground/grass */}
      <div
        className="absolute bottom-0 left-0 right-0 h-12"
        style={{
          background:
            timeOfDay === 'night'
              ? 'linear-gradient(180deg, transparent 0%, #1e3a5f 100%)'
              : 'linear-gradient(180deg, transparent 0%, #86efac 100%)',
          opacity: timeOfDay === 'night' ? 0.5 : 0.6,
        }}
      />

      {/* Content */}
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
}
