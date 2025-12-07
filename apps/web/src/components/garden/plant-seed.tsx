'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface PlantSeedProps {
  /** Width of the SVG (height auto-calculated) */
  size?: number;
  /** Primary color for the seed */
  color?: string;
  /** Additional CSS classes */
  className?: string;
  /** Whether to animate */
  animate?: boolean;
}

/**
 * Seed plant SVG - represents a newly created countdown (< 1 hour old)
 * Small seed in soil with sprouting potential
 */
export function PlantSeed({
  size = 64,
  color = '#a3e635',
  className,
  animate = true,
}: PlantSeedProps) {
  const height = size * 1.2;

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 64 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        'plant-svg plant-seed',
        animate && 'animate-plant-seed',
        className
      )}
      role="img"
      aria-label="Seed plant representing a new countdown"
    >
      {/* Soil/Ground */}
      <ellipse
        cx="32"
        cy="70"
        rx="28"
        ry="8"
        fill="#8B4513"
        className="soil"
      />
      <ellipse
        cx="32"
        cy="68"
        rx="24"
        ry="6"
        fill="#A0522D"
        className="soil-highlight"
      />

      {/* Soil particles */}
      <circle cx="18" cy="66" r="2" fill="#654321" opacity="0.6" />
      <circle cx="42" cy="68" r="1.5" fill="#654321" opacity="0.5" />
      <circle cx="28" cy="70" r="1" fill="#654321" opacity="0.4" />

      {/* Seed in soil */}
      <ellipse
        cx="32"
        cy="58"
        rx="8"
        ry="10"
        fill={color}
        className="seed-body"
      />
      <ellipse
        cx="32"
        cy="56"
        rx="6"
        ry="7"
        fill="white"
        opacity="0.2"
        className="seed-highlight"
      />

      {/* Tiny sprout emerging */}
      <path
        d="M32 48 Q30 44 32 40 Q34 44 32 48"
        fill={color}
        className="seed-sprout"
        opacity="0.8"
      />

      {/* Sparkle effects for new plant */}
      <g className="sparkles" opacity={animate ? 1 : 0}>
        <circle cx="20" cy="45" r="1.5" fill="#FFD700">
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="44" cy="42" r="1" fill="#FFD700">
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="2s"
            begin="0.5s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="38" cy="50" r="1.2" fill="#FFD700">
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="2s"
            begin="1s"
            repeatCount="indefinite"
          />
        </circle>
      </g>
    </svg>
  );
}
