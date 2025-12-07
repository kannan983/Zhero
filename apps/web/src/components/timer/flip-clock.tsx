'use client';

import React, { memo } from 'react';
import { cn } from '@/lib/utils';
import { FlipDigit, FlipDigitSize } from './flip-digit';

export interface FlipClockProps {
  /** Days value (0-999) */
  days: number;
  /** Hours value (0-23) */
  hours: number;
  /** Minutes value (0-59) */
  minutes: number;
  /** Seconds value (0-59) */
  seconds: number;
  /** Size variant */
  size?: FlipDigitSize;
  /** Custom color for digits */
  color?: string;
  /** Whether to use dark mode styling */
  darkMode?: boolean;
  /** Whether to show the T-/T+ prefix */
  showPrefix?: boolean;
  /** Whether timer is expired (T+ state) */
  isExpired?: boolean;
  /** Whether to show labels under each time unit */
  showLabels?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Separator configuration based on size
 */
const separatorConfig: Record<FlipDigitSize, { size: string; gap: string }> = {
  sm: { size: 'text-lg', gap: 'gap-1' },
  md: { size: 'text-2xl', gap: 'gap-2' },
  lg: { size: 'text-3xl', gap: 'gap-3' },
};

/**
 * Label configuration based on size
 */
const labelConfig: Record<FlipDigitSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

/**
 * Split a number into individual digits
 */
function splitDigits(value: number, minDigits: number = 2): number[] {
  const str = value.toString().padStart(minDigits, '0');
  return str.split('').map(Number);
}

/**
 * Time unit display component
 */
interface TimeUnitProps {
  value: number;
  label: string;
  size: FlipDigitSize;
  color?: string;
  darkMode?: boolean;
  showLabels?: boolean;
  minDigits?: number;
}

const TimeUnit = memo(function TimeUnit({
  value,
  label,
  size,
  color,
  darkMode,
  showLabels,
  minDigits = 2,
}: TimeUnitProps) {
  const digits = splitDigits(value, minDigits);
  const config = separatorConfig[size];

  return (
    <div className="flex flex-col items-center">
      <div className={cn('flex', config.gap)}>
        {digits.map((digit, index) => (
          <FlipDigit
            key={`${label}-${index}`}
            digit={digit}
            size={size}
            color={color}
            darkMode={darkMode}
            label={`${label} digit ${index + 1}`}
          />
        ))}
      </div>
      {showLabels && (
        <span
          className={cn(
            'mt-1 uppercase tracking-wider font-medium',
            labelConfig[size],
            darkMode ? 'text-gray-400' : 'text-gray-500'
          )}
        >
          {label}
        </span>
      )}
    </div>
  );
});

/**
 * Separator colon between time units
 */
interface SeparatorProps {
  size: FlipDigitSize;
  darkMode?: boolean;
  color?: string;
}

const Separator = memo(function Separator({
  size,
  darkMode,
  color,
}: SeparatorProps) {
  const config = separatorConfig[size];

  return (
    <div
      className={cn(
        'flex flex-col justify-center items-center font-bold',
        config.size,
        darkMode ? 'text-gray-400' : 'text-gray-600'
      )}
      style={color ? { color } : undefined}
      aria-hidden="true"
    >
      <span className="leading-none">:</span>
    </div>
  );
});

/**
 * T-/T+ Prefix component
 */
interface PrefixProps {
  isExpired: boolean;
  size: FlipDigitSize;
  darkMode?: boolean;
}

const Prefix = memo(function Prefix({
  isExpired,
  size,
  darkMode,
}: PrefixProps) {
  const sizeClasses: Record<FlipDigitSize, string> = {
    sm: 'text-lg font-bold',
    md: 'text-2xl font-bold',
    lg: 'text-3xl font-bold',
  };

  return (
    <div
      className={cn(
        'flex items-center mr-2',
        sizeClasses[size],
        isExpired
          ? 'text-red-500'
          : darkMode
          ? 'text-gray-300'
          : 'text-gray-700'
      )}
      aria-label={isExpired ? 'Time overdue' : 'Time remaining'}
    >
      <span>{isExpired ? 'T+' : 'T-'}</span>
    </div>
  );
});

/**
 * FlipClock Component
 *
 * A complete flip clock display showing days, hours, minutes, and seconds
 * with animated digit transitions.
 *
 * Features:
 * - Multiple flip digits per time unit
 * - T-/T+ prefix for countdown/overdue states
 * - Colon separators between units
 * - Optional labels under each unit
 * - Responsive sizing (sm, md, lg)
 * - Light/dark mode support
 *
 * @example
 * ```tsx
 * <FlipClock
 *   days={365}
 *   hours={4}
 *   minutes={37}
 *   seconds={52}
 *   showPrefix
 *   showLabels
 * />
 * ```
 */
export const FlipClock = memo(function FlipClock({
  days,
  hours,
  minutes,
  seconds,
  size = 'md',
  color,
  darkMode = false,
  showPrefix = true,
  isExpired = false,
  showLabels = true,
  className,
}: FlipClockProps) {
  const config = separatorConfig[size];

  // Determine day digits needed (2-3 based on value)
  const dayDigits = days >= 100 ? 3 : 2;

  return (
    <div
      className={cn(
        'inline-flex items-start',
        config.gap,
        className
      )}
      role="timer"
      aria-live="polite"
      aria-atomic="true"
      aria-label={`${isExpired ? 'Overdue by' : 'Time remaining'}: ${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds`}
    >
      {showPrefix && (
        <Prefix isExpired={isExpired} size={size} darkMode={darkMode} />
      )}

      <TimeUnit
        value={days}
        label="Days"
        size={size}
        color={color}
        darkMode={darkMode}
        showLabels={showLabels}
        minDigits={dayDigits}
      />

      <Separator size={size} darkMode={darkMode} color={color} />

      <TimeUnit
        value={hours}
        label="Hours"
        size={size}
        color={color}
        darkMode={darkMode}
        showLabels={showLabels}
      />

      <Separator size={size} darkMode={darkMode} color={color} />

      <TimeUnit
        value={minutes}
        label="Mins"
        size={size}
        color={color}
        darkMode={darkMode}
        showLabels={showLabels}
      />

      <Separator size={size} darkMode={darkMode} color={color} />

      <TimeUnit
        value={seconds}
        label="Secs"
        size={size}
        color={color}
        darkMode={darkMode}
        showLabels={showLabels}
      />
    </div>
  );
});

FlipClock.displayName = 'FlipClock';

export default FlipClock;
