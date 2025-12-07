'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface PlantWiltingProps {
  /** Width of the SVG */
  size?: number;
  /** Primary color for the plant */
  color?: string;
  /** Additional CSS classes */
  className?: string;
  /** Whether to animate */
  animate?: boolean;
  /** Health percentage (0-100) - lower means more wilted */
  healthPercentage?: number;
}

/**
 * Wilting plant SVG - represents an overdue countdown (T+ state)
 * Drooping, sad plant with falling leaves
 * Gets progressively worse as overdue time increases
 */
export function PlantWilting({
  size = 64,
  color = '#ef4444',
  className,
  animate = true,
  healthPercentage = 50,
}: PlantWiltingProps) {
  const height = size * 1.75;

  // Calculate droop amount based on health (more droop = less health)
  const droopAmount = Math.max(5, 30 - (healthPercentage * 0.25));
  const leafOpacity = Math.max(0.4, healthPercentage / 100);

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 64 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        'plant-svg plant-wilting',
        animate && 'animate-plant-wilt',
        className
      )}
      role="img"
      aria-label="Wilting plant representing an overdue countdown"
    >
      {/* Cracked dry soil */}
      <ellipse
        cx="32"
        cy="104"
        rx="28"
        ry="8"
        fill="#6B4423"
        className="soil soil-dry"
      />
      <ellipse
        cx="32"
        cy="102"
        rx="24"
        ry="6"
        fill="#7C5033"
        className="soil-highlight"
      />

      {/* Soil cracks */}
      <g className="soil-cracks" stroke="#5D3A1A" strokeWidth="0.5" opacity="0.6">
        <path d="M20 102 L22 106 L18 108" />
        <path d="M32 100 L34 105 L30 107" />
        <path d="M42 101 L44 105 L40 108" />
      </g>

      {/* Main stem - drooping */}
      <path
        d={`M32 100 Q${32 + droopAmount * 0.5} 75 ${32 + droopAmount} 45`}
        stroke="#8B6914"
        strokeWidth="4"
        strokeLinecap="round"
        className="stem stem-wilted"
      />

      {/* Wilted leaves - drooping down */}
      <g className="leaves-wilted" opacity={leafOpacity}>
        {/* Bottom left - heavily drooped */}
        <path
          d={`M${32 + droopAmount * 0.3} 85 Q${20 - droopAmount * 0.3} 90 ${12 - droopAmount * 0.5} 95 Q${18} 88 ${24} 86 Q${28} 85 ${32 + droopAmount * 0.3} 85`}
          fill={color}
          className="leaf leaf-wilted"
          opacity="0.7"
        >
          {animate && (
            <animate
              attributeName="opacity"
              values="0.7;0.5;0.7"
              dur="2s"
              repeatCount="indefinite"
            />
          )}
        </path>

        {/* Bottom right - drooped */}
        <path
          d={`M${32 + droopAmount * 0.4} 78 Q${44 + droopAmount * 0.2} 85 ${52 + droopAmount * 0.3} 90 Q${46} 82 ${40} 79 Q${36} 78 ${32 + droopAmount * 0.4} 78`}
          fill={color}
          className="leaf leaf-wilted"
          opacity="0.6"
        >
          {animate && (
            <animate
              attributeName="opacity"
              values="0.6;0.4;0.6"
              dur="2s"
              begin="0.3s"
              repeatCount="indefinite"
            />
          )}
        </path>

        {/* Middle left - very drooped */}
        <path
          d={`M${32 + droopAmount * 0.6} 65 Q${18 - droopAmount * 0.2} 75 ${8 - droopAmount * 0.3} 82 Q${16} 72 ${22} 68 Q${27} 66 ${32 + droopAmount * 0.6} 65`}
          fill={color}
          className="leaf leaf-wilted"
          opacity="0.5"
        >
          {animate && (
            <animate
              attributeName="opacity"
              values="0.5;0.3;0.5"
              dur="2s"
              begin="0.6s"
              repeatCount="indefinite"
            />
          )}
        </path>

        {/* Top - most drooped */}
        <path
          d={`M${32 + droopAmount} 45 Q${32 + droopAmount * 1.2} 55 ${32 + droopAmount * 1.4} 65 Q${34 + droopAmount * 0.8} 52 ${32 + droopAmount} 45`}
          fill={color}
          className="leaf leaf-top-wilted"
          opacity="0.5"
        />
      </g>

      {/* Falling leaves */}
      {animate && (
        <g className="falling-leaves">
          <path
            d="M10 60 Q8 62 6 60 Q8 58 10 60"
            fill={color}
            opacity="0.6"
          >
            <animateMotion
              path="M0,0 Q10,20 5,50 Q0,80 -10,100"
              dur="4s"
              repeatCount="indefinite"
            />
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0;180;360"
              dur="4s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.6;0.4;0"
              dur="4s"
              repeatCount="indefinite"
            />
          </path>

          <path
            d="M50 50 Q48 52 46 50 Q48 48 50 50"
            fill={color}
            opacity="0.5"
          >
            <animateMotion
              path="M0,0 Q-5,15 -10,40 Q-15,70 -5,90"
              dur="5s"
              begin="1s"
              repeatCount="indefinite"
            />
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0;-180;-360"
              dur="5s"
              begin="1s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.5;0.3;0"
              dur="5s"
              begin="1s"
              repeatCount="indefinite"
            />
          </path>

          <path
            d="M40 40 Q38 42 36 40 Q38 38 40 40"
            fill={color}
            opacity="0.4"
          >
            <animateMotion
              path="M0,0 Q5,25 0,60 Q-5,85 5,100"
              dur="6s"
              begin="2s"
              repeatCount="indefinite"
            />
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0;270;540"
              dur="6s"
              begin="2s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.4;0.2;0"
              dur="6s"
              begin="2s"
              repeatCount="indefinite"
            />
          </path>
        </g>
      )}

      {/* Danger indicator - pulsing */}
      <g className="danger-indicator">
        <circle
          cx="52"
          cy="20"
          r="10"
          fill="#fef2f2"
          stroke={color}
          strokeWidth="2"
        >
          {animate && (
            <>
              <animate
                attributeName="r"
                values="10;12;10"
                dur="0.8s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="1;0.7;1"
                dur="0.8s"
                repeatCount="indefinite"
              />
            </>
          )}
        </circle>
        <text
          x="52"
          y="25"
          textAnchor="middle"
          fontSize="14"
          fontWeight="bold"
          fill={color}
        >
          !
        </text>
      </g>

      {/* Dripping water drops (needing water) */}
      {animate && (
        <g className="water-drops" opacity="0.5">
          <ellipse cx="28" cy="90" rx="2" ry="3" fill="#60a5fa">
            <animate
              attributeName="cy"
              values="90;105;90"
              dur="2s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.5;0;0.5"
              dur="2s"
              repeatCount="indefinite"
            />
          </ellipse>
          <ellipse cx="38" cy="85" rx="1.5" ry="2.5" fill="#60a5fa">
            <animate
              attributeName="cy"
              values="85;100;85"
              dur="2.5s"
              begin="0.5s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.4;0;0.4"
              dur="2.5s"
              begin="0.5s"
              repeatCount="indefinite"
            />
          </ellipse>
        </g>
      )}
    </svg>
  );
}
