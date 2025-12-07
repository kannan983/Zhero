'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface PlantSproutProps {
  /** Width of the SVG */
  size?: number;
  /** Primary color for the sprout */
  color?: string;
  /** Additional CSS classes */
  className?: string;
  /** Whether to animate */
  animate?: boolean;
}

/**
 * Sprout plant SVG - represents a countdown with > 5 days remaining
 * Young plant with small leaves, actively growing
 */
export function PlantSprout({
  size = 64,
  color = '#4ade80',
  className,
  animate = true,
}: PlantSproutProps) {
  const height = size * 1.5;

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 64 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        'plant-svg plant-sprout',
        animate && 'animate-plant-sprout',
        className
      )}
      role="img"
      aria-label="Sprout plant representing a countdown with plenty of time"
    >
      {/* Soil/Ground */}
      <ellipse
        cx="32"
        cy="88"
        rx="28"
        ry="8"
        fill="#8B4513"
        className="soil"
      />
      <ellipse
        cx="32"
        cy="86"
        rx="24"
        ry="6"
        fill="#A0522D"
        className="soil-highlight"
      />

      {/* Main stem */}
      <path
        d="M32 84 Q32 60 32 45"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        className="stem"
      />

      {/* Left small leaf */}
      <path
        d="M32 65 Q24 60 20 52 Q24 54 28 56 Q30 60 32 65"
        fill={color}
        className="leaf leaf-left"
      >
        {animate && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="0 32 65;-3 32 65;0 32 65"
            dur="3s"
            repeatCount="indefinite"
          />
        )}
      </path>

      {/* Left leaf vein */}
      <path
        d="M32 65 Q26 59 22 54"
        stroke="white"
        strokeWidth="0.5"
        opacity="0.3"
        className="leaf-vein"
      />

      {/* Right small leaf */}
      <path
        d="M32 58 Q40 53 44 45 Q40 47 36 49 Q34 53 32 58"
        fill={color}
        className="leaf leaf-right"
      >
        {animate && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="0 32 58;3 32 58;0 32 58"
            dur="3s"
            begin="0.5s"
            repeatCount="indefinite"
          />
        )}
      </path>

      {/* Right leaf vein */}
      <path
        d="M32 58 Q38 51 42 47"
        stroke="white"
        strokeWidth="0.5"
        opacity="0.3"
        className="leaf-vein"
      />

      {/* Top growing tip */}
      <path
        d="M32 45 Q30 40 32 35 Q34 40 32 45"
        fill={color}
        className="growing-tip"
      >
        {animate && (
          <animate
            attributeName="d"
            values="M32 45 Q30 40 32 35 Q34 40 32 45;M32 45 Q29 38 32 32 Q35 38 32 45;M32 45 Q30 40 32 35 Q34 40 32 45"
            dur="2s"
            repeatCount="indefinite"
          />
        )}
      </path>

      {/* Growth particles */}
      <g className="growth-particles" opacity={animate ? 1 : 0}>
        <circle cx="25" cy="40" r="1" fill="#90EE90">
          <animate
            attributeName="cy"
            values="40;35;40"
            dur="2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="39" cy="42" r="0.8" fill="#90EE90">
          <animate
            attributeName="cy"
            values="42;37;42"
            dur="2s"
            begin="0.7s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0;1;0"
            dur="2s"
            begin="0.7s"
            repeatCount="indefinite"
          />
        </circle>
      </g>
    </svg>
  );
}
