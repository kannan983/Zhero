'use client';

import React, { memo, useState, useEffect, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useCountdown, formatCountdownDisplay, TimeLeft } from '@/hooks/use-countdown';
import { FlipClock } from './flip-clock';
import { FlipDigitSize } from './flip-digit';

export interface CountdownTimerProps {
  /** Target date for the countdown */
  targetDate: Date;
  /** When the countdown was created (for progress calculation) */
  createdAt: Date;
  /** Custom color theme */
  color?: string;
  /** Size variant */
  size?: FlipDigitSize;
  /** Whether to use dark mode styling */
  darkMode?: boolean;
  /** Whether to show the progress bar */
  showProgress?: boolean;
  /** Whether to show the T-/T+ prefix */
  showPrefix?: boolean;
  /** Whether to show labels under time units */
  showLabels?: boolean;
  /** Callback when countdown reaches zero */
  onZero?: () => void;
  /** Callback to trigger celebration effect */
  onCelebrate?: () => void;
  /** Whether timer is active */
  isActive?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Card title for accessibility */
  title?: string;
}

/**
 * Progress bar component
 */
interface ProgressBarProps {
  percentage: number;
  state: TimeLeft['state'];
  color?: string;
  darkMode?: boolean;
}

const ProgressBar = memo(function ProgressBar({
  percentage,
  state,
  color,
  darkMode,
}: ProgressBarProps) {
  // Clamp percentage for display (allow negative to show overdue)
  const displayPercentage = Math.max(0, Math.min(100, percentage));

  // Warm sunset state gradients
  const stateGradients: Record<TimeLeft['state'], string> = {
    healthy: color
      ? `linear-gradient(90deg, ${color} 0%, ${color}dd 100%)`
      : 'linear-gradient(90deg, #22c55e 0%, #4ade80 100%)',
    warning: 'linear-gradient(90deg, #fb923c 0%, #fdba74 100%)',
    danger: 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)',
  };

  return (
    <div
      className={cn(
        'w-full h-3 rounded-full overflow-hidden',
        darkMode ? 'bg-gray-700' : 'bg-gray-100/80'
      )}
      role="progressbar"
      aria-valuenow={displayPercentage}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${displayPercentage.toFixed(0)}% time remaining`}
    >
      <div
        className={cn(
          'h-full rounded-full transition-all duration-500 relative overflow-hidden',
          state === 'danger' && 'animate-pulse'
        )}
        style={{
          width: `${displayPercentage}%`,
          background: stateGradients[state],
        }}
      >
        {/* Shine effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-shimmer" />
      </div>
    </div>
  );
});

/**
 * State indicator badge
 */
interface StateBadgeProps {
  state: TimeLeft['state'];
  isExpired: boolean;
}

const StateBadge = memo(function StateBadge({
  state,
  isExpired,
}: StateBadgeProps) {
  const config: Record<TimeLeft['state'], { label: string; icon: string; className: string }> = {
    healthy: {
      label: 'Growing',
      icon: '🌱',
      className: 'bg-nature-100 text-nature-700 border border-nature-200',
    },
    warning: {
      label: 'Blooming',
      icon: '🌻',
      className: 'bg-sunset-100 text-sunset-700 border border-sunset-200',
    },
    danger: {
      label: isExpired ? 'Needs Water' : 'Wilting',
      icon: isExpired ? '💧' : '🥀',
      className: 'bg-red-100 text-red-700 border border-red-200',
    },
  };

  const { label, icon, className } = config[state];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold shadow-sm',
        className
      )}
    >
      <span>{icon}</span>
      {label}
    </span>
  );
});

/**
 * CountdownTimer Component
 *
 * A complete countdown timer with flip clock display, progress tracking,
 * and state-based visual feedback.
 *
 * Features:
 * - Live countdown with flip clock animation
 * - T- (countdown) and T+ (overdue) states
 * - Progress bar showing time elapsed
 * - Visual states: healthy (green), warning (yellow), danger (red)
 * - Red pulsing border when overdue
 * - Zero transition callback for celebration effects
 * - Accessibility support with ARIA attributes
 * - Responsive sizing (sm, md, lg)
 *
 * @example
 * ```tsx
 * <CountdownTimer
 *   targetDate={new Date('2025-01-01')}
 *   createdAt={new Date()}
 *   color="#6366f1"
 *   showProgress
 *   onZero={() => triggerCelebration()}
 * />
 * ```
 */
export const CountdownTimer = memo(function CountdownTimer({
  targetDate,
  createdAt,
  color,
  size = 'md',
  darkMode = false,
  showProgress = true,
  showPrefix = true,
  showLabels = true,
  onZero,
  onCelebrate,
  isActive = true,
  className,
  title,
}: CountdownTimerProps) {
  const [showFlash, setShowFlash] = useState(false);
  const hasTriggeredCelebrationRef = useRef(false);

  // Handle zero transition
  const handleZero = useCallback(() => {
    // Show flash effect
    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 500);

    // Trigger celebration once
    if (!hasTriggeredCelebrationRef.current && onCelebrate) {
      hasTriggeredCelebrationRef.current = true;
      onCelebrate();
    }

    // Call onZero callback
    onZero?.();
  }, [onZero, onCelebrate]);

  const timeLeft = useCountdown(targetDate, createdAt, {
    onZero: handleZero,
    isActive,
  });

  // Reset celebration trigger if target date changes to future
  useEffect(() => {
    if (!timeLeft.isExpired) {
      hasTriggeredCelebrationRef.current = false;
    }
  }, [timeLeft.isExpired]);

  // Determine border/glow state
  const getBorderClass = () => {
    if (timeLeft.state === 'danger') {
      return 'timer-border-danger border-2';
    }
    if (timeLeft.state === 'warning') {
      return 'timer-border-warning border-2';
    }
    return 'border';
  };

  // Screen reader text for countdown
  const srText = formatCountdownDisplay(timeLeft, 'text');

  return (
    <div
      className={cn(
        'relative rounded-2xl p-6 transition-all duration-300',
        darkMode
          ? 'bg-gray-900/90 backdrop-blur-sm text-white border border-white/10'
          : 'bg-white/80 backdrop-blur-sm text-gray-900 shadow-soft-lg',
        getBorderClass(),
        showFlash && 'animate-pulse',
        className
      )}
      style={
        color && timeLeft.state === 'healthy'
          ? { borderColor: color }
          : undefined
      }
      role="region"
      aria-label={title || 'Countdown timer'}
    >
      {/* Flash overlay for T-0 transition */}
      {showFlash && (
        <div
          className="absolute inset-0 bg-white rounded-lg z-10 pointer-events-none"
          style={{ animation: 'flash 0.5s ease-out' }}
          aria-hidden="true"
        />
      )}

      {/* Header with state badge */}
      <div className="flex items-center justify-between mb-6">
        {title && (
          <h3 className={cn(
            'font-display font-semibold text-lg',
            darkMode ? 'text-white' : 'text-gray-900'
          )}>
            {title}
          </h3>
        )}
        <StateBadge state={timeLeft.state} isExpired={timeLeft.isExpired} />
      </div>

      {/* Main flip clock display */}
      <div className="flex justify-center py-4">
        <FlipClock
          days={timeLeft.days}
          hours={timeLeft.hours}
          minutes={timeLeft.minutes}
          seconds={timeLeft.seconds}
          size={size}
          color={timeLeft.state === 'healthy' ? color : undefined}
          darkMode={darkMode}
          showPrefix={showPrefix}
          isExpired={timeLeft.isExpired}
          showLabels={showLabels}
        />
      </div>

      {/* Screen reader announcement */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {srText}
      </div>

      {/* Progress bar */}
      {showProgress && (
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
            <span>Progress</span>
            <span className="font-medium">{Math.round(timeLeft.percentage)}%</span>
          </div>
          <ProgressBar
            percentage={timeLeft.percentage}
            state={timeLeft.state}
            color={color}
            darkMode={darkMode}
          />
        </div>
      )}

      {/* State glow effects */}
      {timeLeft.state === 'danger' && (
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            boxShadow: '0 0 30px rgba(239, 68, 68, 0.2), inset 0 0 20px rgba(239, 68, 68, 0.05)',
            animation: 'timer-glow-danger 2s ease-in-out infinite',
          }}
          aria-hidden="true"
        />
      )}
      {timeLeft.state === 'warning' && (
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            boxShadow: '0 0 20px rgba(251, 146, 60, 0.15), inset 0 0 15px rgba(251, 146, 60, 0.05)',
          }}
          aria-hidden="true"
        />
      )}
      {timeLeft.state === 'healthy' && (
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            boxShadow: '0 0 15px rgba(34, 197, 94, 0.1)',
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );
});

CountdownTimer.displayName = 'CountdownTimer';

export default CountdownTimer;
