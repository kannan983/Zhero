'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface PlantGrowingProps {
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
 * Growing plant SVG - represents a countdown with 1-5 days remaining
 * Healthy mature plant with full leaves, swaying gently
 */
export function PlantGrowing({
  size = 64,
  color = '#22c55e',
  className,
  animate = true,
}: PlantGrowingProps) {
  const height = size * 1.75;

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 64 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        'plant-svg plant-growing',
        animate && 'animate-plant-sway',
        className
      )}
      role="img"
      aria-label="Growing plant representing a healthy countdown on track"
    >
      {/* Soil/Ground */}
      <ellipse
        cx="32"
        cy="104"
        rx="28"
        ry="8"
        fill="#8B4513"
        className="soil"
      />
      <ellipse
        cx="32"
        cy="102"
        rx="24"
        ry="6"
        fill="#A0522D"
        className="soil-highlight"
      />

      {/* Main stem */}
      <path
        d="M32 100 Q32 70 32 35"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        className="stem"
      />

      {/* Bottom left leaf */}
      <g className="leaf-group leaf-bottom-left">
        <path
          d="M32 85 Q20 80 12 70 Q18 74 24 76 Q28 80 32 85"
          fill={color}
          className="leaf"
        >
          {animate && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 32 85;-4 32 85;0 32 85"
              dur="4s"
              repeatCount="indefinite"
            />
          )}
        </path>
        <path
          d="M32 85 Q22 77 15 72"
          stroke="white"
          strokeWidth="0.5"
          opacity="0.3"
        />
      </g>

      {/* Bottom right leaf */}
      <g className="leaf-group leaf-bottom-right">
        <path
          d="M32 80 Q44 75 52 65 Q46 69 40 71 Q36 75 32 80"
          fill={color}
          className="leaf"
        >
          {animate && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 32 80;4 32 80;0 32 80"
              dur="4s"
              begin="0.3s"
              repeatCount="indefinite"
            />
          )}
        </path>
        <path
          d="M32 80 Q42 73 49 67"
          stroke="white"
          strokeWidth="0.5"
          opacity="0.3"
        />
      </g>

      {/* Middle left leaf */}
      <g className="leaf-group leaf-middle-left">
        <path
          d="M32 65 Q18 58 8 46 Q16 52 22 55 Q27 60 32 65"
          fill={color}
          className="leaf"
        >
          {animate && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 32 65;-5 32 65;0 32 65"
              dur="3.5s"
              begin="0.5s"
              repeatCount="indefinite"
            />
          )}
        </path>
        <path
          d="M32 65 Q20 56 12 48"
          stroke="white"
          strokeWidth="0.5"
          opacity="0.3"
        />
      </g>

      {/* Middle right leaf */}
      <g className="leaf-group leaf-middle-right">
        <path
          d="M32 55 Q46 48 56 36 Q48 42 42 45 Q37 50 32 55"
          fill={color}
          className="leaf"
        >
          {animate && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 32 55;5 32 55;0 32 55"
              dur="3.5s"
              begin="0.8s"
              repeatCount="indefinite"
            />
          )}
        </path>
        <path
          d="M32 55 Q44 46 52 38"
          stroke="white"
          strokeWidth="0.5"
          opacity="0.3"
        />
      </g>

      {/* Top leaves - crown */}
      <g className="crown">
        <path
          d="M32 35 Q24 28 18 18 Q24 24 28 27 Q30 31 32 35"
          fill={color}
          className="leaf leaf-top-left"
        >
          {animate && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 32 35;-3 32 35;0 32 35"
              dur="3s"
              repeatCount="indefinite"
            />
          )}
        </path>
        <path
          d="M32 35 Q40 28 46 18 Q40 24 36 27 Q34 31 32 35"
          fill={color}
          className="leaf leaf-top-right"
        >
          {animate && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 32 35;3 32 35;0 32 35"
              dur="3s"
              begin="0.2s"
              repeatCount="indefinite"
            />
          )}
        </path>
        <path
          d="M32 35 Q30 24 32 12 Q34 24 32 35"
          fill={color}
          className="leaf leaf-top-center"
        >
          {animate && (
            <animate
              attributeName="d"
              values="M32 35 Q30 24 32 12 Q34 24 32 35;M32 35 Q29 22 32 8 Q35 22 32 35;M32 35 Q30 24 32 12 Q34 24 32 35"
              dur="2.5s"
              repeatCount="indefinite"
            />
          )}
        </path>
      </g>

      {/* Health indicator - small flower buds */}
      <g className="flower-buds" opacity="0.8">
        <circle cx="18" cy="18" r="3" fill="#fbbf24" />
        <circle cx="46" cy="18" r="2.5" fill="#fbbf24" />
      </g>
    </svg>
  );
}
