'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface WinterBackgroundProps {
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
 * Winter season background with evergreen trees
 * Features cool blue gradients, falling snow, and aurora effects
 */
export function WinterBackground({
  animate = true,
  timeOfDay = 'day',
  className,
  children,
}: WinterBackgroundProps) {
  const getGradient = () => {
    switch (timeOfDay) {
      case 'dawn':
        return 'linear-gradient(180deg, #f0f9ff 0%, #e0f2fe 30%, #bae6fd 70%, #7dd3fc 100%)';
      case 'dusk':
        return 'linear-gradient(180deg, #e0f2fe 0%, #a78bfa 30%, #7c3aed 70%, #5b21b6 100%)';
      case 'night':
        return 'linear-gradient(180deg, #0c4a6e 0%, #075985 30%, #0284c7 70%, #0369a1 100%)';
      default:
        return 'linear-gradient(180deg, #e0f2fe 0%, #bae6fd 50%, #7dd3fc 100%)';
    }
  };

  return (
    <div
      className={cn(
        'winter-background relative w-full h-full overflow-hidden',
        className
      )}
      style={{ background: getGradient() }}
    >
      {/* Aurora effect for night */}
      {timeOfDay === 'night' && animate && (
        <div className="aurora absolute inset-x-0 top-0 h-1/2 overflow-hidden pointer-events-none">
          <div
            className="absolute inset-0 opacity-30"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(34, 197, 94, 0.3) 20%, rgba(59, 130, 246, 0.2) 40%, rgba(168, 85, 247, 0.2) 60%, transparent 100%)',
              animation: 'aurora-wave 8s ease-in-out infinite',
            }}
          />
          <div
            className="absolute inset-0 opacity-20"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(74, 222, 128, 0.2) 30%, rgba(96, 165, 250, 0.2) 50%, transparent 100%)',
              animation: 'aurora-wave 12s ease-in-out infinite 2s',
            }}
          />
        </div>
      )}

      {/* Sun for day */}
      {timeOfDay !== 'night' && (
        <div
          className={cn(
            'absolute rounded-full',
            timeOfDay === 'dawn' && 'top-1/3 right-1/4 w-14 h-14 bg-amber-100 opacity-60',
            timeOfDay === 'day' && 'top-8 right-1/4 w-16 h-16 bg-yellow-100 opacity-70',
            timeOfDay === 'dusk' && 'bottom-1/3 left-1/4 w-20 h-20 bg-purple-300 opacity-50'
          )}
          style={{
            boxShadow:
              timeOfDay === 'day'
                ? '0 0 40px 15px rgba(254, 249, 195, 0.3)'
                : '0 0 30px 10px rgba(216, 180, 254, 0.2)',
          }}
        />
      )}

      {/* Stars and moon for night */}
      {timeOfDay === 'night' && (
        <>
          <div className="stars absolute inset-0">
            {[...Array(40)].map((_, i) => (
              <div
                key={i}
                className="absolute bg-white rounded-full"
                style={{
                  width: `${1 + Math.random() * 2}px`,
                  height: `${1 + Math.random() * 2}px`,
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 60}%`,
                  opacity: 0.4 + Math.random() * 0.6,
                  animation: animate
                    ? `twinkle ${1.5 + Math.random() * 2}s ease-in-out infinite ${Math.random() * 2}s`
                    : 'none',
                }}
              />
            ))}
          </div>
          {/* Moon with glow */}
          <div className="moon absolute top-10 right-14">
            <div
              className="w-16 h-16 rounded-full bg-slate-100"
              style={{ boxShadow: '0 0 30px 10px rgba(241, 245, 249, 0.3)' }}
            >
              <div className="absolute top-3 left-4 w-4 h-4 rounded-full bg-slate-200 opacity-40" />
              <div className="absolute top-7 left-8 w-2 h-2 rounded-full bg-slate-200 opacity-30" />
            </div>
          </div>
        </>
      )}

      {/* Distant mountains */}
      <svg
        className="absolute bottom-0 left-0 right-0 h-1/3 opacity-50"
        viewBox="0 0 400 100"
        preserveAspectRatio="none"
      >
        <path
          d="M0 100 L50 40 L100 70 L150 30 L200 60 L250 20 L300 50 L350 35 L400 55 L400 100 Z"
          fill={timeOfDay === 'night' ? '#0369a1' : '#94a3b8'}
          opacity="0.5"
        />
        <path
          d="M0 100 L75 50 L150 75 L225 45 L300 70 L375 40 L400 60 L400 100 Z"
          fill={timeOfDay === 'night' ? '#0284c7' : '#cbd5e1'}
          opacity="0.6"
        />
        {/* Snow caps */}
        <path
          d="M50 40 L45 45 L55 45 Z M150 30 L145 37 L155 37 Z M250 20 L242 30 L258 30 Z M350 35 L343 43 L357 43 Z"
          fill="white"
          opacity="0.8"
        />
      </svg>

      {/* Evergreen trees */}
      <svg
        className="absolute bottom-0 left-4 w-20 h-32 opacity-60"
        viewBox="0 0 40 80"
      >
        {/* Tree trunk */}
        <rect x="17" y="60" width="6" height="20" fill="#5c4033" />
        {/* Tree layers */}
        <polygon points="20,5 5,30 35,30" fill={timeOfDay === 'night' ? '#065f46' : '#166534'} />
        <polygon points="20,15 3,45 37,45" fill={timeOfDay === 'night' ? '#047857' : '#15803d'} />
        <polygon points="20,30 0,65 40,65" fill={timeOfDay === 'night' ? '#059669' : '#16a34a'} />
        {/* Snow on branches */}
        <polygon points="20,5 10,20 30,20" fill="white" opacity="0.6" />
        <polygon points="20,15 7,35 33,35" fill="white" opacity="0.5" />
      </svg>

      <svg
        className="absolute bottom-0 right-8 w-16 h-28 opacity-50"
        viewBox="0 0 40 80"
      >
        <rect x="17" y="60" width="6" height="20" fill="#5c4033" />
        <polygon points="20,10 7,35 33,35" fill={timeOfDay === 'night' ? '#065f46' : '#166534'} />
        <polygon points="20,25 4,55 36,55" fill={timeOfDay === 'night' ? '#047857' : '#15803d'} />
        <polygon points="20,40 2,70 38,70" fill={timeOfDay === 'night' ? '#059669' : '#16a34a'} />
        <polygon points="20,10 12,25 28,25" fill="white" opacity="0.5" />
      </svg>

      {/* Falling snow */}
      {animate && (
        <div className="snow absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(50)].map((_, i) => {
            const size = 2 + Math.random() * 4;
            return (
              <div
                key={i}
                className="snowflake absolute rounded-full bg-white"
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  left: `${Math.random() * 100}%`,
                  top: '-10px',
                  opacity: 0.6 + Math.random() * 0.4,
                  animation: `snow-fall ${5 + Math.random() * 5}s linear infinite ${Math.random() * 5}s`,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Frost effect at bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-4 opacity-40"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.8) 100%)',
        }}
      />

      {/* Snow-covered ground */}
      <div
        className="absolute bottom-0 left-0 right-0 h-12"
        style={{
          background: 'linear-gradient(180deg, rgba(241,245,249,0.8) 0%, #f8fafc 100%)',
        }}
      />

      {/* Snow mounds */}
      <svg
        className="absolute bottom-0 left-0 right-0 h-8"
        viewBox="0 0 400 30"
        preserveAspectRatio="none"
      >
        <path
          d="M0 30 Q25 15 50 25 Q75 10 100 20 Q125 5 150 25 Q175 15 200 20 Q225 8 250 22 Q275 12 300 25 Q325 18 350 22 Q375 10 400 25 L400 30 Z"
          fill="white"
          opacity="0.9"
        />
      </svg>

      {/* Content */}
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
}
