'use client';

import React, { useEffect, useState, useRef, memo } from 'react';
import { cn } from '@/lib/utils';

export type FlipDigitSize = 'sm' | 'md' | 'lg';

export interface FlipDigitProps {
  /** The digit to display (0-9) */
  digit: number;
  /** Size variant */
  size?: FlipDigitSize;
  /** Custom color for the digit */
  color?: string;
  /** Whether to use dark mode styling */
  darkMode?: boolean;
  /** Label for accessibility */
  label?: string;
  /** Whether animations are enabled (respects prefers-reduced-motion) */
  animate?: boolean;
}

/**
 * Size configuration for the flip digit card
 */
const sizeConfig: Record<
  FlipDigitSize,
  {
    container: string;
    digit: string;
    divider: string;
  }
> = {
  sm: {
    container: 'w-8 h-10',
    digit: 'text-xl',
    divider: 'h-px',
  },
  md: {
    container: 'w-12 h-16',
    digit: 'text-3xl',
    divider: 'h-0.5',
  },
  lg: {
    container: 'w-16 h-20',
    digit: 'text-4xl',
    divider: 'h-1',
  },
};

/**
 * FlipDigit Component
 *
 * Displays a single digit with a 3D flip card animation when the value changes.
 * Uses CSS 3D transforms for a realistic flip effect.
 *
 * Features:
 * - Top-down flip animation (300ms ease-in-out)
 * - Responsive sizing (sm, md, lg)
 * - Light/dark mode support
 * - Accessibility support with aria labels
 * - Respects prefers-reduced-motion
 *
 * @example
 * ```tsx
 * <FlipDigit digit={5} size="md" />
 * ```
 */
export const FlipDigit = memo(function FlipDigit({
  digit,
  size = 'md',
  color,
  darkMode = false,
  label,
  animate = true,
}: FlipDigitProps) {
  const [isFlipping, setIsFlipping] = useState(false);
  const [displayDigit, setDisplayDigit] = useState(digit);
  const [prevDigit, setPrevDigit] = useState(digit);
  const prefersReducedMotion = useRef(false);

  // Check for reduced motion preference
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      prefersReducedMotion.current = mediaQuery.matches;

      const handler = (e: MediaQueryListEvent) => {
        prefersReducedMotion.current = e.matches;
      };

      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, []);

  // Handle digit change animation
  useEffect(() => {
    if (digit !== displayDigit) {
      // Store previous digit for animation
      setPrevDigit(displayDigit);

      if (animate && !prefersReducedMotion.current) {
        // Start flip animation
        setIsFlipping(true);

        // Update display digit halfway through animation
        const halfwayTimeout = setTimeout(() => {
          setDisplayDigit(digit);
        }, 150); // Half of 300ms animation

        // End animation
        const endTimeout = setTimeout(() => {
          setIsFlipping(false);
        }, 300);

        return () => {
          clearTimeout(halfwayTimeout);
          clearTimeout(endTimeout);
        };
      } else {
        // No animation - instant update
        setDisplayDigit(digit);
      }
    }
  }, [digit, displayDigit, animate]);

  const config = sizeConfig[size];

  // Base card styles with warm sunset theme
  const cardBaseStyles = cn(
    'relative rounded-xl shadow-soft overflow-hidden',
    config.container,
    darkMode
      ? 'bg-gray-800/90 text-white border border-white/10'
      : 'bg-white/80 backdrop-blur-sm text-gray-900 border border-sunset-200/50'
  );

  // Digit text styles
  const digitStyles = cn(
    'font-mono font-bold tabular-nums',
    config.digit
  );

  // Custom color override
  const textColorStyle = color ? { color } : undefined;

  return (
    <div
      className={cn('flip-digit-container', config.container)}
      style={{ perspective: '300px' }}
      role="img"
      aria-label={label || `Digit ${displayDigit}`}
    >
      {/* Static bottom half (shows new digit) */}
      <div className={cardBaseStyles}>
        {/* Top half of digit */}
        <div
          className={cn(
            'absolute inset-x-0 top-0 h-1/2 flex items-end justify-center overflow-hidden',
            darkMode ? 'bg-gray-700' : 'bg-gradient-to-b from-sunset-50 to-white'
          )}
        >
          <span
            className={cn(digitStyles, 'translate-y-1/2')}
            style={textColorStyle}
          >
            {displayDigit}
          </span>
        </div>

        {/* Bottom half of digit */}
        <div
          className={cn(
            'absolute inset-x-0 bottom-0 h-1/2 flex items-start justify-center overflow-hidden',
            darkMode ? 'bg-gray-800' : 'bg-white/90'
          )}
        >
          <span
            className={cn(digitStyles, '-translate-y-1/2')}
            style={textColorStyle}
          >
            {displayDigit}
          </span>
        </div>

        {/* Center divider line */}
        <div
          className={cn(
            'absolute inset-x-0 top-1/2 -translate-y-1/2 z-10',
            config.divider,
            darkMode ? 'bg-gray-900' : 'bg-sunset-200/50'
          )}
        />
      </div>

      {/* Animated flip card (top half flipping down) */}
      {isFlipping && (
        <div
          className={cn(
            'absolute inset-0 z-20',
            config.container
          )}
          style={{ perspective: '300px' }}
        >
          {/* Front of flip card (shows previous digit, flips away) */}
          <div
            className={cn(
              'absolute inset-x-0 top-0 h-1/2 rounded-t-xl overflow-hidden',
              'origin-bottom',
              darkMode ? 'bg-gray-700' : 'bg-gradient-to-b from-sunset-50 to-white'
            )}
            style={{
              animation: 'flipTop 0.3s ease-in-out forwards',
              backfaceVisibility: 'hidden',
              transformStyle: 'preserve-3d',
            }}
          >
            <div className="absolute inset-0 flex items-end justify-center overflow-hidden">
              <span
                className={cn(digitStyles, 'translate-y-1/2')}
                style={textColorStyle}
              >
                {prevDigit}
              </span>
            </div>
          </div>

          {/* Back of flip card (shows new digit, flips in) */}
          <div
            className={cn(
              'absolute inset-x-0 bottom-0 h-1/2 rounded-b-xl overflow-hidden',
              'origin-top',
              darkMode ? 'bg-gray-800' : 'bg-white/90'
            )}
            style={{
              animation: 'flipBottom 0.3s ease-in-out forwards',
              backfaceVisibility: 'hidden',
              transformStyle: 'preserve-3d',
            }}
          >
            <div className="absolute inset-0 flex items-start justify-center overflow-hidden">
              <span
                className={cn(digitStyles, '-translate-y-1/2')}
                style={textColorStyle}
              >
                {displayDigit}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

FlipDigit.displayName = 'FlipDigit';

export default FlipDigit;
