'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface SummerBackgroundProps {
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
 * Summer season background with sunflowers
 * Features warm golden gradients, butterflies, and bright sunshine
 */
export function SummerBackground({
  animate = true,
  timeOfDay = 'day',
  className,
  children,
}: SummerBackgroundProps) {
  const getGradient = () => {
    switch (timeOfDay) {
      case 'dawn':
        return 'linear-gradient(180deg, #fefce8 0%, #fef3c7 30%, #fde68a 70%, #fcd34d 100%)';
      case 'dusk':
        return 'linear-gradient(180deg, #fef3c7 0%, #fbbf24 30%, #f97316 70%, #ea580c 100%)';
      case 'night':
        return 'linear-gradient(180deg, #0f172a 0%, #1e293b 40%, #334155 80%, #475569 100%)';
      default:
        return 'linear-gradient(180deg, #fef3c7 0%, #fcd34d 50%, #f59e0b 100%)';
    }
  };

  return (
    <div
      className={cn(
        'summer-background relative w-full h-full overflow-hidden',
        className
      )}
      style={{ background: getGradient() }}
    >
      {/* Sun */}
      {timeOfDay !== 'night' && (
        <div className="sun-container absolute">
          <div
            className={cn(
              'rounded-full',
              timeOfDay === 'dawn' && 'absolute top-1/3 right-1/4 w-20 h-20 bg-amber-300',
              timeOfDay === 'day' && 'absolute top-6 right-1/4 w-24 h-24 bg-yellow-400',
              timeOfDay === 'dusk' && 'absolute bottom-1/4 left-1/4 w-28 h-28 bg-orange-500'
            )}
            style={{
              boxShadow:
                timeOfDay === 'day'
                  ? '0 0 80px 30px rgba(250, 204, 21, 0.5)'
                  : '0 0 60px 20px rgba(251, 146, 60, 0.4)',
            }}
          >
            {/* Sun rays */}
            {timeOfDay === 'day' && animate && (
              <div className="sun-rays absolute inset-0">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1 bg-yellow-300 opacity-40"
                    style={{
                      height: '40px',
                      left: '50%',
                      top: '50%',
                      transform: `rotate(${i * 45}deg) translateY(-60px)`,
                      transformOrigin: '0 0',
                      animation: animate
                        ? `ray-pulse 2s ease-in-out infinite ${i * 0.2}s`
                        : 'none',
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stars and moon for night */}
      {timeOfDay === 'night' && (
        <>
          <div className="stars absolute inset-0 overflow-hidden">
            {[...Array(30)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-white rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 50}%`,
                  opacity: 0.4 + Math.random() * 0.6,
                  animation: animate
                    ? `twinkle ${2 + Math.random() * 2}s ease-in-out infinite ${Math.random() * 2}s`
                    : 'none',
                }}
              />
            ))}
          </div>
          <div
            className="absolute top-10 right-20 w-14 h-14 rounded-full bg-slate-200"
            style={{ boxShadow: '0 0 25px 8px rgba(203, 213, 225, 0.2)' }}
          />
        </>
      )}

      {/* Heat shimmer effect for hot days */}
      {animate && timeOfDay === 'day' && (
        <div
          className="absolute bottom-20 left-0 right-0 h-20 opacity-30"
          style={{
            background:
              'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.1) 2px, rgba(255,255,255,0.1) 4px)',
            animation: 'heat-shimmer 2s ease-in-out infinite',
          }}
        />
      )}

      {/* Butterflies */}
      {animate && timeOfDay !== 'night' && (
        <div className="butterflies absolute inset-0 pointer-events-none">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="butterfly absolute"
              style={{
                left: `${20 + Math.random() * 60}%`,
                top: `${20 + Math.random() * 40}%`,
              }}
            >
              <svg
                width="20"
                height="16"
                viewBox="0 0 20 16"
                style={{
                  animation: `butterfly-flutter ${3 + Math.random() * 2}s ease-in-out infinite ${Math.random() * 3}s`,
                }}
              >
                {/* Left wing */}
                <ellipse
                  cx="6"
                  cy="8"
                  rx="5"
                  ry="7"
                  fill={['#f472b6', '#a78bfa', '#60a5fa', '#34d399'][i % 4]}
                  opacity="0.8"
                >
                  <animate
                    attributeName="rx"
                    values="5;2;5"
                    dur="0.3s"
                    repeatCount="indefinite"
                  />
                </ellipse>
                {/* Right wing */}
                <ellipse
                  cx="14"
                  cy="8"
                  rx="5"
                  ry="7"
                  fill={['#f472b6', '#a78bfa', '#60a5fa', '#34d399'][i % 4]}
                  opacity="0.8"
                >
                  <animate
                    attributeName="rx"
                    values="5;2;5"
                    dur="0.3s"
                    repeatCount="indefinite"
                  />
                </ellipse>
                {/* Body */}
                <ellipse cx="10" cy="8" rx="1.5" ry="6" fill="#1f2937" />
              </svg>
            </div>
          ))}
        </div>
      )}

      {/* Distant hills */}
      <svg
        className="absolute bottom-0 left-0 right-0 h-1/4 opacity-40"
        viewBox="0 0 400 100"
        preserveAspectRatio="none"
      >
        <path
          d="M0 100 Q50 60 100 80 Q150 50 200 70 Q250 40 300 60 Q350 30 400 50 L400 100 Z"
          fill={timeOfDay === 'night' ? '#1e293b' : '#65a30d'}
          opacity="0.5"
        />
        <path
          d="M0 100 Q75 70 150 85 Q225 60 300 75 Q375 50 400 65 L400 100 Z"
          fill={timeOfDay === 'night' ? '#334155' : '#84cc16'}
          opacity="0.6"
        />
      </svg>

      {/* Grass/ground */}
      <div
        className="absolute bottom-0 left-0 right-0 h-16"
        style={{
          background:
            timeOfDay === 'night'
              ? 'linear-gradient(180deg, transparent 0%, #1e3a5f 100%)'
              : 'linear-gradient(180deg, transparent 0%, #4ade80 100%)',
          opacity: 0.7,
        }}
      />

      {/* Content */}
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
}
