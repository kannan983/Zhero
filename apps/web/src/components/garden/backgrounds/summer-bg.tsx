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
 * Summer season background - Warm Sunset Theme
 * Features beautiful warm gradients, floating flowers, butterflies, and soft sunlight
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
        return 'linear-gradient(180deg, #fff7ed 0%, #ffedd5 30%, #fed7aa 60%, #fdba74 100%)';
      case 'dusk':
        return 'linear-gradient(180deg, #fef3c7 0%, #fcd34d 20%, #fb923c 50%, #ea580c 80%, #9a3412 100%)';
      case 'night':
        return 'linear-gradient(180deg, #0f172a 0%, #1e293b 30%, #334155 60%, #1e1b4b 100%)';
      default:
        // Beautiful warm sunset gradient
        return 'linear-gradient(180deg, #fff7ed 0%, #ffedd5 20%, #fed7aa 40%, #fdba74 60%, #fb923c 80%, #ea580c 100%)';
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
      {/* Sun with warm glow */}
      {timeOfDay !== 'night' && (
        <div className="sun-container absolute">
          <div
            className={cn(
              'rounded-full transition-all duration-1000',
              timeOfDay === 'dawn' && 'absolute top-1/4 right-1/4 w-24 h-24',
              timeOfDay === 'day' && 'absolute top-8 right-1/4 w-28 h-28',
              timeOfDay === 'dusk' && 'absolute bottom-1/3 left-1/4 w-32 h-32'
            )}
            style={{
              background: timeOfDay === 'dusk'
                ? 'linear-gradient(135deg, #fbbf24 0%, #f97316 50%, #ea580c 100%)'
                : 'linear-gradient(135deg, #fef3c7 0%, #fcd34d 50%, #f97316 100%)',
              boxShadow: timeOfDay === 'day'
                ? '0 0 100px 40px rgba(251, 191, 36, 0.4), 0 0 200px 80px rgba(251, 146, 60, 0.2)'
                : '0 0 80px 30px rgba(249, 115, 22, 0.5), 0 0 150px 60px rgba(234, 88, 12, 0.3)',
            }}
          >
            {/* Sun rays */}
            {timeOfDay !== 'night' && animate && (
              <div className="sun-rays absolute inset-0">
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute bg-gradient-to-b from-yellow-300/40 to-transparent"
                    style={{
                      width: '3px',
                      height: '50px',
                      left: '50%',
                      top: '50%',
                      transform: `rotate(${i * 30}deg) translateY(-70px)`,
                      transformOrigin: '0 0',
                      animation: animate
                        ? `ray-pulse 3s ease-in-out infinite ${i * 0.15}s`
                        : 'none',
                      opacity: 0.6,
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
            {[...Array(50)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  width: `${1 + Math.random() * 2}px`,
                  height: `${1 + Math.random() * 2}px`,
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 60}%`,
                  opacity: 0.3 + Math.random() * 0.7,
                  animation: animate
                    ? `twinkle ${2 + Math.random() * 3}s ease-in-out infinite ${Math.random() * 3}s`
                    : 'none',
                }}
              />
            ))}
          </div>
          <div
            className="absolute top-12 right-24 w-16 h-16 rounded-full"
            style={{
              background: 'linear-gradient(135deg, #fef3c7 0%, #e2e8f0 100%)',
              boxShadow: '0 0 40px 10px rgba(254, 243, 199, 0.3)',
            }}
          />
        </>
      )}

      {/* Floating decorative flowers */}
      {animate && timeOfDay !== 'night' && (
        <div className="floating-flowers absolute inset-0 pointer-events-none overflow-hidden">
          {[
            { emoji: '🌸', x: 15, y: 20, delay: 0, duration: 6 },
            { emoji: '🌺', x: 75, y: 35, delay: 1.5, duration: 7 },
            { emoji: '🌻', x: 85, y: 60, delay: 0.5, duration: 5.5 },
            { emoji: '🌷', x: 25, y: 55, delay: 2, duration: 6.5 },
            { emoji: '🌼', x: 60, y: 25, delay: 1, duration: 5 },
            { emoji: '🪻', x: 40, y: 45, delay: 2.5, duration: 7.5 },
          ].map((flower, i) => (
            <div
              key={i}
              className="absolute text-2xl opacity-60"
              style={{
                left: `${flower.x}%`,
                top: `${flower.y}%`,
                animation: `float ${flower.duration}s ease-in-out infinite ${flower.delay}s`,
              }}
            >
              {flower.emoji}
            </div>
          ))}
        </div>
      )}

      {/* Butterflies */}
      {animate && timeOfDay !== 'night' && (
        <div className="butterflies absolute inset-0 pointer-events-none">
          {[
            { color: '#fb923c', x: 20, y: 30 },
            { color: '#fbbf24', x: 70, y: 25 },
            { color: '#f97316', x: 45, y: 40 },
            { color: '#fdba74', x: 80, y: 50 },
          ].map((butterfly, i) => (
            <div
              key={i}
              className="butterfly absolute"
              style={{
                left: `${butterfly.x}%`,
                top: `${butterfly.y}%`,
              }}
            >
              <svg
                width="24"
                height="18"
                viewBox="0 0 24 18"
                style={{
                  animation: `butterfly-flutter ${4 + i * 0.5}s ease-in-out infinite ${i * 0.8}s`,
                }}
              >
                {/* Left wing */}
                <ellipse
                  cx="7"
                  cy="9"
                  rx="6"
                  ry="8"
                  fill={butterfly.color}
                  opacity="0.8"
                >
                  <animate
                    attributeName="rx"
                    values="6;2;6"
                    dur="0.25s"
                    repeatCount="indefinite"
                  />
                </ellipse>
                {/* Right wing */}
                <ellipse
                  cx="17"
                  cy="9"
                  rx="6"
                  ry="8"
                  fill={butterfly.color}
                  opacity="0.8"
                >
                  <animate
                    attributeName="rx"
                    values="6;2;6"
                    dur="0.25s"
                    repeatCount="indefinite"
                  />
                </ellipse>
                {/* Wing details */}
                <ellipse cx="7" cy="7" rx="2.5" ry="3" fill="white" opacity="0.3" />
                <ellipse cx="17" cy="7" rx="2.5" ry="3" fill="white" opacity="0.3" />
                {/* Body */}
                <ellipse cx="12" cy="9" rx="1.5" ry="7" fill="#1f2937" />
                {/* Antennae */}
                <path d="M11 3 Q9 1 8 0" stroke="#1f2937" strokeWidth="0.5" fill="none" />
                <path d="M13 3 Q15 1 16 0" stroke="#1f2937" strokeWidth="0.5" fill="none" />
              </svg>
            </div>
          ))}
        </div>
      )}

      {/* Illustrated mountains with warm colors */}
      <svg
        className="absolute bottom-0 left-0 right-0 h-1/3"
        viewBox="0 0 1440 300"
        preserveAspectRatio="none"
        fill="none"
      >
        {/* Far mountains - purple/violet */}
        <path
          d="M0 300 L0 200 Q100 150 200 180 Q350 120 500 160 Q650 100 800 140 Q950 80 1100 120 Q1250 90 1350 110 L1440 100 L1440 300 Z"
          fill={timeOfDay === 'night' ? '#1e1b4b' : '#c4b5fd'}
          opacity={timeOfDay === 'night' ? '0.5' : '0.4'}
        />

        {/* Mid mountains - warm purple */}
        <path
          d="M0 300 L0 220 Q150 170 300 200 Q450 150 600 180 Q750 130 900 160 Q1050 120 1200 150 Q1350 130 1440 140 L1440 300 Z"
          fill={timeOfDay === 'night' ? '#312e81' : '#a78bfa'}
          opacity={timeOfDay === 'night' ? '0.6' : '0.5'}
        />

        {/* Near hills - green */}
        <path
          d="M0 300 L0 250 Q200 210 400 240 Q600 200 800 230 Q1000 190 1200 220 Q1350 210 1440 200 L1440 300 Z"
          fill={timeOfDay === 'night' ? '#1e3a5f' : '#86efac'}
          opacity={timeOfDay === 'night' ? '0.7' : '0.6'}
        />

        {/* Grass/ground layer */}
        <path
          d="M0 300 L0 270 Q360 250 720 265 Q1080 250 1440 260 L1440 300 Z"
          fill={timeOfDay === 'night' ? '#134e4a' : '#4ade80'}
          opacity="0.8"
        />
      </svg>

      {/* Decorative grass blades */}
      <svg
        className="absolute bottom-0 left-0 right-0 h-20"
        viewBox="0 0 200 40"
        preserveAspectRatio="none"
        fill="none"
      >
        {[...Array(30)].map((_, i) => (
          <path
            key={i}
            d={`M${5 + i * 6.5} 40 Q${5 + i * 6.5 + (Math.random() - 0.5) * 4} ${25 - Math.random() * 10} ${5 + i * 6.5} ${10 + Math.random() * 10}`}
            stroke={timeOfDay === 'night' ? '#065f46' : '#22c55e'}
            strokeWidth="1.5"
            fill="none"
            opacity={0.5 + Math.random() * 0.3}
            style={{
              animation: animate
                ? `grass-sway ${2 + Math.random()}s ease-in-out infinite ${Math.random()}s`
                : 'none',
            }}
          />
        ))}
      </svg>

      {/* Floating particles/pollen */}
      {animate && timeOfDay !== 'night' && (
        <div className="particles absolute inset-0 pointer-events-none">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-yellow-200"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${30 + Math.random() * 40}%`,
                opacity: 0.3 + Math.random() * 0.4,
                animation: `float-particle ${5 + Math.random() * 5}s ease-in-out infinite ${Math.random() * 5}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 w-full h-full">{children}</div>

      {/* Animations */}
      <style jsx>{`
        @keyframes ray-pulse {
          0%, 100% { opacity: 0.4; height: 50px; }
          50% { opacity: 0.7; height: 60px; }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(5deg); }
        }
        @keyframes butterfly-flutter {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          25% { transform: translate(20px, -10px) rotate(5deg); }
          50% { transform: translate(40px, 5px) rotate(-3deg); }
          75% { transform: translate(20px, -5px) rotate(3deg); }
        }
        @keyframes grass-sway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(3deg); }
        }
        @keyframes float-particle {
          0%, 100% { transform: translate(0, 0); opacity: 0.3; }
          50% { transform: translate(10px, -20px); opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}
