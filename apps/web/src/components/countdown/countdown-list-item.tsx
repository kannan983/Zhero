'use client';

import React, { useState, useEffect } from 'react';

interface Countdown {
  id: string;
  title: string;
  description?: string | null;
  targetDate: Date;
  color: string;
  icon?: string | null;
  isCompleted: boolean;
  completedAt?: Date | null;
  completedEarly?: boolean | null;
  isPinned: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface CountdownListItemProps {
  countdown: Countdown;
  onPin?: (id: string) => void;
  onUnpin?: (id: string) => void;
  onComplete?: (id: string) => void;
  onDelete?: (id: string) => void;
  onEdit?: (id: string) => void;
  heroPoints?: number;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  totalSeconds: number;
}

function calculateTimeRemaining(targetDate: Date): TimeRemaining {
  const now = new Date().getTime();
  const target = new Date(targetDate).getTime();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true, totalSeconds: 0 };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / (60 * 60 * 24));
  const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isExpired: false, totalSeconds };
}

export function CountdownListItem({
  countdown,
  onPin,
  onUnpin,
  onComplete,
  onDelete,
  heroPoints,
}: CountdownListItemProps) {
  const [timeLeft, setTimeLeft] = useState<TimeRemaining>(() =>
    calculateTimeRemaining(countdown.targetDate)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeRemaining(countdown.targetDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown.targetDate]);

  // Calculate remaining percentage
  const targetTime = new Date(countdown.targetDate).getTime();
  const createdTime = countdown.createdAt ? new Date(countdown.createdAt).getTime() : 0;
  const nowTime = new Date().getTime();
  const totalDuration = targetTime - createdTime;
  const remaining = targetTime - nowTime;

  let remainingPercent: number;
  if (!createdTime || totalDuration <= 0 || isNaN(totalDuration)) {
    const hoursLeft = timeLeft.totalSeconds / 3600;
    if (hoursLeft < 1) remainingPercent = 5;
    else if (hoursLeft < 6) remainingPercent = 20;
    else if (hoursLeft < 24) remainingPercent = 40;
    else if (hoursLeft < 72) remainingPercent = 60;
    else remainingPercent = 80;
  } else {
    remainingPercent = Math.min(100, Math.max(0, (remaining / totalDuration) * 100));
  }

  if (timeLeft.isExpired) {
    remainingPercent = 0;
  }

  // Determine urgency level
  const getUrgency = (): 'normal' | 'warning' | 'danger' => {
    if (timeLeft.isExpired) return 'danger';
    if (timeLeft.days === 0 && timeLeft.hours < 1) return 'danger';
    if (timeLeft.days === 0 && timeLeft.hours < 6) return 'warning';
    if (timeLeft.days === 0 && timeLeft.hours < 24) return 'warning';
    return 'normal';
  };

  const urgency = getUrgency();

  const getUrgencyColors = () => {
    switch (urgency) {
      case 'danger':
        return {
          text: 'text-[hsl(var(--coral-400))]',
          bg: 'bg-[hsl(var(--coral-500)/0.1)]',
          border: 'border-[hsl(var(--coral-500)/0.3)]',
          progress: 'bg-gradient-to-r from-[hsl(var(--coral-600))] to-[hsl(var(--coral-500))]'
        };
      case 'warning':
        return {
          text: 'text-[hsl(var(--warning-400))]',
          bg: 'bg-[hsl(var(--warning-500)/0.1)]',
          border: 'border-[hsl(var(--warning-500)/0.3)]',
          progress: 'bg-gradient-to-r from-[hsl(var(--warning-500))] to-[hsl(var(--warning-400))]'
        };
      default:
        return {
          text: 'text-[hsl(var(--cyan-300))]',
          bg: 'bg-[hsl(var(--cyan-400)/0.1)]',
          border: 'border-[hsl(var(--cyan-400)/0.2)]',
          progress: 'bg-gradient-to-r from-[hsl(var(--cyan-500))] to-[hsl(var(--cyan-400))]'
        };
    }
  };

  const colors = getUrgencyColors();

  // Completed state
  if (countdown.isCompleted) {
    return (
      <div className="card-dark p-4 border-emerald-500/20 bg-gradient-to-r from-emerald-500/5 to-transparent">
        <div className="flex items-center gap-4">
          {/* Icon & Title */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {countdown.icon && <span className="text-xl flex-shrink-0">{countdown.icon}</span>}
            <div className="min-w-0">
              <h3 className="font-semibold font-display text-[hsl(var(--text-primary))] truncate">{countdown.title}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="badge-success text-[10px] py-0.5">
                  Completed {countdown.completedEarly ? 'early' : 'on time'}
                </span>
                {heroPoints !== undefined && (
                  <span className="text-xs text-emerald-400 font-mono">+{heroPoints} pts</span>
                )}
              </div>
            </div>
          </div>

          {/* Delete button */}
          <button
            onClick={() => onDelete?.(countdown.id)}
            className="p-2 hover:bg-[hsl(var(--coral-500)/0.1)] rounded-lg transition-colors text-[hsl(var(--text-muted))] hover:text-[hsl(var(--coral-400))]"
            title="Remove"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  // Format time display
  const formatTimeUnit = (value: number, unit: string) => {
    return `${String(value).padStart(2, '0')}${unit}`;
  };

  return (
    <div className={`card-dark p-4 hover:border-[hsl(var(--cyan-400)/0.3)] transition-all ${urgency === 'danger' ? 'animate-pulse-soft' : ''}`}>
      <div className="flex items-center gap-4">
        {/* Icon & Title */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {countdown.icon && <span className="text-xl flex-shrink-0">{countdown.icon}</span>}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold font-display text-[hsl(var(--text-primary))] truncate">{countdown.title}</h3>
              {countdown.isPinned && (
                <span className="text-[hsl(var(--cyan-400))] flex-shrink-0" title="Pinned">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                </span>
              )}
            </div>
            {countdown.description && (
              <p className="text-xs text-[hsl(var(--text-muted))] truncate mt-0.5">{countdown.description}</p>
            )}
          </div>
        </div>

        {/* Timer Display - Compact */}
        <div className={`flex items-center gap-1 font-mono text-sm font-bold ${colors.text} flex-shrink-0`}>
          {timeLeft.days > 0 && (
            <>
              <span className="bg-[hsl(var(--bg-elevated))] px-2 py-1 rounded">{formatTimeUnit(timeLeft.days, 'd')}</span>
              <span className="text-[hsl(var(--text-dim))]">:</span>
            </>
          )}
          <span className="bg-[hsl(var(--bg-elevated))] px-2 py-1 rounded">{formatTimeUnit(timeLeft.hours, 'h')}</span>
          <span className="text-[hsl(var(--text-dim))]">:</span>
          <span className="bg-[hsl(var(--bg-elevated))] px-2 py-1 rounded">{formatTimeUnit(timeLeft.minutes, 'm')}</span>
          <span className="text-[hsl(var(--text-dim))] hidden sm:inline">:</span>
          <span className="bg-[hsl(var(--bg-elevated))] px-2 py-1 rounded hidden sm:inline">{formatTimeUnit(timeLeft.seconds, 's')}</span>
        </div>

        {/* Progress bar - mini */}
        <div className="w-16 flex-shrink-0 hidden md:block">
          <div className="h-1.5 bg-[hsl(var(--bg-muted))] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${colors.progress}`}
              style={{ width: `${Math.max(remainingPercent, 2)}%` }}
            />
          </div>
          <p className="text-[10px] text-[hsl(var(--text-muted))] text-right mt-0.5">{Math.round(remainingPercent)}%</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => countdown.isPinned ? onUnpin?.(countdown.id) : onPin?.(countdown.id)}
            className="p-2 hover:bg-[hsl(var(--bg-subtle))] rounded-lg transition-colors text-[hsl(var(--text-muted))] hover:text-[hsl(var(--cyan-400))]"
            title={countdown.isPinned ? 'Unpin' : 'Pin'}
          >
            <svg className="w-4 h-4" fill={countdown.isPinned ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
          </button>
          <button
            onClick={() => onComplete?.(countdown.id)}
            className="p-2 hover:bg-[hsl(var(--cyan-400)/0.1)] rounded-lg transition-colors text-[hsl(var(--text-muted))] hover:text-[hsl(var(--cyan-400))]"
            title="Mark Complete"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </button>
          <button
            onClick={() => onDelete?.(countdown.id)}
            className="p-2 hover:bg-[hsl(var(--coral-500)/0.1)] rounded-lg transition-colors text-[hsl(var(--text-muted))] hover:text-[hsl(var(--coral-400))]"
            title="Delete"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
