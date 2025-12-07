'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Time remaining breakdown for countdown display
 */
export interface TimeLeft {
  /** Days remaining (or elapsed if T+) */
  days: number;
  /** Hours remaining (or elapsed if T+) */
  hours: number;
  /** Minutes remaining (or elapsed if T+) */
  minutes: number;
  /** Seconds remaining (or elapsed if T+) */
  seconds: number;
  /** Total milliseconds remaining (negative if T+) */
  total: number;
  /** Whether the countdown has expired (T+ state) */
  isExpired: boolean;
  /** Progress percentage from 0-100 (0 when complete, negative continues past 0) */
  percentage: number;
  /** Visual state for styling: healthy (normal), warning (<24h), danger (expired) */
  state: 'healthy' | 'warning' | 'danger';
}

/** Milliseconds in common time units */
const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = MS_PER_SECOND * 60;
const MS_PER_HOUR = MS_PER_MINUTE * 60;
const MS_PER_DAY = MS_PER_HOUR * 24;

/** Warning threshold: 24 hours */
const WARNING_THRESHOLD_MS = MS_PER_DAY;

/**
 * Calculate time breakdown from milliseconds
 */
function calculateTimeBreakdown(totalMs: number): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const absMs = Math.abs(totalMs);

  const days = Math.floor(absMs / MS_PER_DAY);
  const hours = Math.floor((absMs % MS_PER_DAY) / MS_PER_HOUR);
  const minutes = Math.floor((absMs % MS_PER_HOUR) / MS_PER_MINUTE);
  const seconds = Math.floor((absMs % MS_PER_MINUTE) / MS_PER_SECOND);

  return { days, hours, minutes, seconds };
}

/**
 * Calculate countdown state based on remaining time
 */
function calculateState(totalMs: number): 'healthy' | 'warning' | 'danger' {
  if (totalMs <= 0) {
    return 'danger';
  }
  if (totalMs <= WARNING_THRESHOLD_MS) {
    return 'warning';
  }
  return 'healthy';
}

/**
 * Calculate progress percentage
 * @param totalMs - Current remaining time in ms
 * @param totalDurationMs - Original total duration from creation to target
 * @returns Percentage from 0-100 (can be negative if overdue)
 */
function calculateProgress(totalMs: number, totalDurationMs: number): number {
  if (totalDurationMs <= 0) {
    return totalMs <= 0 ? 0 : 100;
  }

  const progress = (totalMs / totalDurationMs) * 100;

  // Clamp to reasonable range for display, but allow negative for overdue
  return Math.min(100, progress);
}

/**
 * Custom hook for countdown timer logic
 *
 * Features:
 * - Client-side countdown calculation
 * - T- (before deadline) and T+ (overdue) states
 * - Progress percentage tracking
 * - Visual state management (healthy/warning/danger)
 * - Tab visibility optimization
 * - Intersection observer support for pausing non-visible timers
 *
 * @param targetDate - The countdown target date
 * @param createdAt - When the countdown was created (for progress calculation)
 * @param options - Optional configuration
 * @returns TimeLeft object with all countdown data
 *
 * @example
 * ```tsx
 * const { days, hours, minutes, seconds, isExpired, state } = useCountdown(
 *   new Date('2025-01-01'),
 *   new Date()
 * );
 * ```
 */
export function useCountdown(
  targetDate: Date,
  createdAt: Date,
  options: {
    /** Callback when countdown reaches zero */
    onZero?: () => void;
    /** Whether the timer should be active (default: true) */
    isActive?: boolean;
    /** Update interval in ms (default: 1000) */
    updateInterval?: number;
  } = {}
): TimeLeft {
  const { onZero, isActive = true, updateInterval = 1000 } = options;

  // Track if we've already triggered the onZero callback
  const hasTriggeredZeroRef = useRef(false);
  // Track document visibility
  const [isVisible, setIsVisible] = useState(true);

  /**
   * Calculate current time remaining
   */
  const calculateTimeLeft = useCallback((): TimeLeft => {
    const now = new Date();
    const target = new Date(targetDate);
    const created = new Date(createdAt);

    // Total ms remaining (negative if overdue)
    const totalMs = target.getTime() - now.getTime();

    // Total duration from creation to target
    const totalDurationMs = target.getTime() - created.getTime();

    const { days, hours, minutes, seconds } = calculateTimeBreakdown(totalMs);
    const state = calculateState(totalMs);
    const percentage = calculateProgress(totalMs, totalDurationMs);
    const isExpired = totalMs <= 0;

    return {
      days,
      hours,
      minutes,
      seconds,
      total: totalMs,
      isExpired,
      percentage,
      state,
    };
  }, [targetDate, createdAt]);

  // Initialize state with current calculation
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft);

  // Handle document visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(document.visibilityState === 'visible');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Main countdown interval
  useEffect(() => {
    // Don't run if not active or not visible
    if (!isActive || !isVisible) {
      return;
    }

    // Update immediately when becoming visible
    setTimeLeft(calculateTimeLeft());

    const interval = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);

      // Trigger onZero callback exactly once when crossing zero
      if (
        newTimeLeft.isExpired &&
        !hasTriggeredZeroRef.current &&
        onZero
      ) {
        hasTriggeredZeroRef.current = true;
        onZero();
      }
    }, updateInterval);

    return () => clearInterval(interval);
  }, [isActive, isVisible, calculateTimeLeft, updateInterval, onZero]);

  // Reset the zero trigger when target date changes
  useEffect(() => {
    const now = new Date();
    const target = new Date(targetDate);
    // Only reset if the new target is in the future
    if (target.getTime() > now.getTime()) {
      hasTriggeredZeroRef.current = false;
    }
  }, [targetDate]);

  return timeLeft;
}

/**
 * Hook for managing multiple countdown timers efficiently
 * Uses a single interval for all timers
 *
 * @param countdowns - Array of countdown configurations
 * @returns Array of TimeLeft objects in the same order
 */
export function useMultipleCountdowns(
  countdowns: Array<{
    id: string;
    targetDate: Date;
    createdAt: Date;
    onZero?: () => void;
  }>
): Map<string, TimeLeft> {
  const [timers, setTimers] = useState<Map<string, TimeLeft>>(new Map());
  const triggeredZeroRef = useRef<Set<string>>(new Set());
  const [isVisible, setIsVisible] = useState(true);

  // Handle document visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(document.visibilityState === 'visible');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    const updateAll = () => {
      const now = new Date();
      const newTimers = new Map<string, TimeLeft>();

      countdowns.forEach(({ id, targetDate, createdAt, onZero }) => {
        const target = new Date(targetDate);
        const created = new Date(createdAt);

        const totalMs = target.getTime() - now.getTime();
        const totalDurationMs = target.getTime() - created.getTime();

        const { days, hours, minutes, seconds } = calculateTimeBreakdown(totalMs);
        const state = calculateState(totalMs);
        const percentage = calculateProgress(totalMs, totalDurationMs);
        const isExpired = totalMs <= 0;

        const timeLeft: TimeLeft = {
          days,
          hours,
          minutes,
          seconds,
          total: totalMs,
          isExpired,
          percentage,
          state,
        };

        newTimers.set(id, timeLeft);

        // Trigger onZero callback exactly once
        if (isExpired && !triggeredZeroRef.current.has(id) && onZero) {
          triggeredZeroRef.current.add(id);
          onZero();
        }
      });

      setTimers(newTimers);
    };

    // Update immediately
    updateAll();

    // Then update every second
    const interval = setInterval(updateAll, 1000);

    return () => clearInterval(interval);
  }, [countdowns, isVisible]);

  return timers;
}

/**
 * Format time value with leading zero
 */
export function formatTimeValue(value: number): string {
  return value.toString().padStart(2, '0');
}

/**
 * Format full countdown display string
 * @param timeLeft - TimeLeft object from useCountdown
 * @param format - Display format (default: 'T')
 * @returns Formatted string like "T- 365 : 04 : 37 : 52" or "T+ 00 : 01 : 23 : 45"
 */
export function formatCountdownDisplay(
  timeLeft: TimeLeft,
  format: 'T' | 'text' = 'T'
): string {
  const prefix = timeLeft.isExpired ? 'T+' : 'T-';
  const { days, hours, minutes, seconds } = timeLeft;

  if (format === 'T') {
    return `${prefix} ${days.toString().padStart(2, '0')} : ${formatTimeValue(hours)} : ${formatTimeValue(minutes)} : ${formatTimeValue(seconds)}`;
  }

  // Text format for accessibility
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} day${days !== 1 ? 's' : ''}`);
  if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? 's' : ''}`);
  if (minutes > 0) parts.push(`${minutes} minute${minutes !== 1 ? 's' : ''}`);
  parts.push(`${seconds} second${seconds !== 1 ? 's' : ''}`);

  const timeStr = parts.join(', ');
  return timeLeft.isExpired ? `${timeStr} overdue` : `${timeStr} remaining`;
}
