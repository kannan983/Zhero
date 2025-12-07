'use client';

import React, { useMemo, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { Weather, ParticleConfig, LightningConfig } from '@/lib/garden';

export interface WeatherEffectProps {
  /** Weather configuration */
  weather: Weather;
  /** Particle configuration */
  particles: ParticleConfig;
  /** Lightning configuration */
  lightning?: LightningConfig;
  /** Whether to respect reduced motion preferences */
  respectReducedMotion?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Weather effects overlay component
 * Renders precipitation and atmospheric effects based on weather state
 */
export function WeatherEffect({
  weather,
  particles,
  lightning,
  respectReducedMotion = true,
  className,
}: WeatherEffectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);

  // Check for reduced motion preference
  useEffect(() => {
    if (!respectReducedMotion) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [respectReducedMotion]);

  const shouldAnimate = !prefersReducedMotion;

  // Generate particles
  const particleElements = useMemo(() => {
    if (particles.type === 'none' || particles.count === 0) {
      return null;
    }

    return [...Array(particles.count)].map((_, i) => {
      const delay = Math.random() * 5;
      const duration = (5 / particles.speed) + Math.random() * 3;
      const left = Math.random() * 100;
      const size = particles.size.min + Math.random() * (particles.size.max - particles.size.min);

      return (
        <div
          key={i}
          className={cn(
            'weather-particle absolute pointer-events-none',
            `particle-${particles.type}`
          )}
          style={{
            left: `${left}%`,
            top: '-10px',
            width: particles.type === 'rain' ? '2px' : `${size}px`,
            height: particles.type === 'rain' ? `${size * 4}px` : `${size}px`,
            opacity: particles.opacity,
            animation: shouldAnimate
              ? `${particles.type}-fall ${duration}s linear infinite ${delay}s`
              : 'none',
            backgroundColor:
              particles.type === 'rain'
                ? 'rgba(147, 197, 253, 0.6)'
                : particles.type === 'snow'
                ? 'white'
                : undefined,
            borderRadius: particles.type === 'snow' ? '50%' : '0',
          }}
        />
      );
    });
  }, [particles, shouldAnimate]);

  // Lightning flash effect
  const [flashActive, setFlashActive] = React.useState(false);

  useEffect(() => {
    if (!lightning?.enabled || !shouldAnimate) return;

    const intervalMs = (60 / lightning.frequency) * 1000;
    const interval = setInterval(() => {
      setFlashActive(true);
      setTimeout(() => setFlashActive(false), 150);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [lightning, shouldAnimate]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'weather-effects absolute inset-0 overflow-hidden pointer-events-none z-20',
        weather.className,
        className
      )}
      aria-hidden="true"
    >
      {/* Cloud layer */}
      {weather.cloudCoverage > 20 && (
        <div
          className="clouds absolute inset-x-0 top-0 h-1/3"
          style={{
            opacity: weather.cloudCoverage / 100,
          }}
        >
          {[...Array(Math.ceil(weather.cloudCoverage / 15))].map((_, i) => (
            <div
              key={i}
              className="cloud absolute bg-gray-300 rounded-full"
              style={{
                width: `${100 + Math.random() * 150}px`,
                height: `${40 + Math.random() * 40}px`,
                left: `${i * 20 + Math.random() * 10}%`,
                top: `${Math.random() * 30}%`,
                opacity: 0.6 + Math.random() * 0.3,
                filter: 'blur(8px)',
                animation: shouldAnimate
                  ? `cloud-drift ${30 + Math.random() * 20}s linear infinite ${Math.random() * 20}s`
                  : 'none',
              }}
            />
          ))}
        </div>
      )}

      {/* Precipitation particles */}
      {particleElements}

      {/* Lightning flash overlay */}
      {lightning?.enabled && flashActive && (
        <div
          className="lightning-flash absolute inset-0 bg-white pointer-events-none"
          style={{
            opacity: lightning.intensity * 0.8,
            animation: 'lightning-flash 0.15s ease-out',
          }}
        />
      )}

      {/* Wind streaks for stormy weather */}
      {weather.type === 'stormy' && shouldAnimate && (
        <div className="wind-streaks absolute inset-0 overflow-hidden">
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              className="wind-streak absolute h-px bg-white opacity-10"
              style={{
                width: `${50 + Math.random() * 100}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                transform: 'rotate(-15deg)',
                animation: `wind-streak ${0.5 + Math.random() * 0.5}s linear infinite ${Math.random() * 0.5}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Weather filter overlay */}
      <div
        className="weather-filter absolute inset-0 pointer-events-none"
        style={{
          backgroundColor:
            weather.type === 'stormy'
              ? 'rgba(30, 41, 59, 0.3)'
              : weather.type === 'rainy'
              ? 'rgba(71, 85, 105, 0.15)'
              : 'transparent',
          mixBlendMode: 'multiply',
        }}
      />
    </div>
  );
}

/**
 * Simple rain effect component
 */
export function RainEffect({
  intensity = 'moderate',
  className,
}: {
  intensity?: 'light' | 'moderate' | 'heavy';
  className?: string;
}) {
  const count = intensity === 'heavy' ? 150 : intensity === 'moderate' ? 80 : 40;

  return (
    <div
      className={cn(
        'rain-effect absolute inset-0 overflow-hidden pointer-events-none',
        className
      )}
      aria-hidden="true"
    >
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className="raindrop absolute w-0.5 bg-blue-300 opacity-40"
          style={{
            height: `${8 + Math.random() * 12}px`,
            left: `${Math.random() * 100}%`,
            top: '-20px',
            animation: `rain-fall ${0.5 + Math.random() * 0.5}s linear infinite ${Math.random() * 0.5}s`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Simple snow effect component
 */
export function SnowEffect({
  intensity = 'moderate',
  className,
}: {
  intensity?: 'light' | 'moderate' | 'heavy';
  className?: string;
}) {
  const count = intensity === 'heavy' ? 100 : intensity === 'moderate' ? 60 : 30;

  return (
    <div
      className={cn(
        'snow-effect absolute inset-0 overflow-hidden pointer-events-none',
        className
      )}
      aria-hidden="true"
    >
      {[...Array(count)].map((_, i) => {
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
  );
}
