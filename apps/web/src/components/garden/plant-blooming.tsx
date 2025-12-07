'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface PlantBloomingProps {
  /** Width of the SVG */
  size?: number;
  /** Primary color for the plant */
  color?: string;
  /** Additional CSS classes */
  className?: string;
  /** Whether to animate */
  animate?: boolean;
}

/**
 * Blooming plant SVG - represents a countdown with < 24 hours remaining
 * Beautiful flowering plant but with warning coloring
 * Pulses to indicate urgency
 */
export function PlantBlooming({
  size = 64,
  color = '#fbbf24',
  className,
  animate = true,
}: PlantBloomingProps) {
  const height = size * 2;

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 64 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        'plant-svg plant-blooming',
        animate && 'animate-plant-pulse',
        className
      )}
      role="img"
      aria-label="Blooming plant representing a countdown approaching deadline"
    >
      {/* Glow effect for urgency */}
      <defs>
        <filter id="bloom-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="flower-center" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
      </defs>

      {/* Soil/Ground */}
      <ellipse
        cx="32"
        cy="120"
        rx="28"
        ry="8"
        fill="#8B4513"
        className="soil"
      />
      <ellipse
        cx="32"
        cy="118"
        rx="24"
        ry="6"
        fill="#A0522D"
        className="soil-highlight"
      />

      {/* Main stem */}
      <path
        d="M32 116 Q32 80 32 50"
        stroke="#22c55e"
        strokeWidth="5"
        strokeLinecap="round"
        className="stem"
      />

      {/* Leaves along stem */}
      <g className="leaves">
        <path
          d="M32 95 Q20 90 12 80 Q18 84 24 86 Q28 90 32 95"
          fill="#22c55e"
          className="leaf"
        >
          {animate && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 32 95;-3 32 95;0 32 95"
              dur="3s"
              repeatCount="indefinite"
            />
          )}
        </path>
        <path
          d="M32 80 Q44 75 52 65 Q46 69 40 71 Q36 75 32 80"
          fill="#22c55e"
          className="leaf"
        >
          {animate && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 32 80;3 32 80;0 32 80"
              dur="3s"
              begin="0.5s"
              repeatCount="indefinite"
            />
          )}
        </path>
        <path
          d="M32 65 Q18 58 10 48 Q16 52 22 55 Q27 60 32 65"
          fill="#22c55e"
          className="leaf"
        >
          {animate && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 32 65;-3 32 65;0 32 65"
              dur="3s"
              begin="1s"
              repeatCount="indefinite"
            />
          )}
        </path>
      </g>

      {/* Main flower */}
      <g className="flower" filter={animate ? 'url(#bloom-glow)' : undefined}>
        {/* Petals */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
          <ellipse
            key={angle}
            cx="32"
            cy="30"
            rx="6"
            ry="16"
            fill={color}
            transform={`rotate(${angle} 32 30) translate(0 -12)`}
            opacity="0.9"
            className="petal"
          >
            {animate && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                values={`${angle} 32 30;${angle + 2} 32 30;${angle} 32 30`}
                dur="2s"
                begin={`${i * 0.1}s`}
                repeatCount="indefinite"
                additive="sum"
              />
            )}
          </ellipse>
        ))}

        {/* Flower center */}
        <circle
          cx="32"
          cy="30"
          r="8"
          fill="url(#flower-center)"
          className="flower-center"
        >
          {animate && (
            <animate
              attributeName="r"
              values="8;9;8"
              dur="1.5s"
              repeatCount="indefinite"
            />
          )}
        </circle>

        {/* Center details */}
        <circle cx="30" cy="28" r="1.5" fill="#f59e0b" opacity="0.6" />
        <circle cx="34" cy="29" r="1" fill="#f59e0b" opacity="0.5" />
        <circle cx="32" cy="32" r="1.2" fill="#f59e0b" opacity="0.6" />
      </g>

      {/* Urgency particles */}
      <g className="urgency-particles" opacity={animate ? 1 : 0}>
        {[
          { cx: 20, cy: 25, delay: '0s' },
          { cx: 44, cy: 28, delay: '0.5s' },
          { cx: 25, cy: 40, delay: '1s' },
          { cx: 40, cy: 35, delay: '1.5s' },
        ].map((particle, i) => (
          <circle
            key={i}
            cx={particle.cx}
            cy={particle.cy}
            r="2"
            fill={color}
          >
            <animate
              attributeName="opacity"
              values="0;1;0"
              dur="2s"
              begin={particle.delay}
              repeatCount="indefinite"
            />
            <animate
              attributeName="r"
              values="1;3;1"
              dur="2s"
              begin={particle.delay}
              repeatCount="indefinite"
            />
          </circle>
        ))}
      </g>

      {/* Warning indicator */}
      <g className="warning-indicator">
        <circle
          cx="52"
          cy="15"
          r="8"
          fill="#fef3c7"
          stroke={color}
          strokeWidth="2"
        >
          {animate && (
            <animate
              attributeName="opacity"
              values="1;0.5;1"
              dur="1s"
              repeatCount="indefinite"
            />
          )}
        </circle>
        <text
          x="52"
          y="19"
          textAnchor="middle"
          fontSize="10"
          fontWeight="bold"
          fill={color}
        >
          !
        </text>
      </g>
    </svg>
  );
}
