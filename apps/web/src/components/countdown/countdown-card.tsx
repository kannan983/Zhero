'use client';

import React, { useState, useEffect } from 'react';
import { Confetti } from './confetti';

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

interface CountdownCardProps {
  countdown: Countdown;
  onPin?: (id: string) => void;
  onUnpin?: (id: string) => void;
  onComplete?: (id: string) => void;
  onDelete?: (id: string) => void;
  onEdit?: (id: string) => void;
  heroPoints?: number;
  onCompletionAnimationEnd?: () => void;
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

interface TimeUnitProps {
  value: number;
  label: string;
  urgency?: 'normal' | 'warning' | 'danger';
}

function TimeUnit({ value, label, urgency = 'normal' }: TimeUnitProps) {
  const getStyles = () => {
    switch (urgency) {
      case 'danger':
        return {
          box: 'border-[hsl(var(--coral-500)/0.5)] glow-coral',
          number: 'text-[hsl(var(--coral-400))]'
        };
      case 'warning':
        return {
          box: 'border-[hsl(var(--warning-500)/0.4)] glow-warning',
          number: 'text-[hsl(var(--warning-400))]'
        };
      default:
        return {
          box: 'border-[hsl(var(--cyan-400)/0.3)]',
          number: 'text-[hsl(var(--cyan-300))]'
        };
    }
  };

  const styles = getStyles();

  return (
    <div className="timer-digit">
      <div className={`timer-box ${styles.box}`}>
        <span className={`timer-number ${styles.number}`}>
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <span className="timer-label">{label}</span>
    </div>
  );
}

export function CountdownCard({
  countdown,
  onPin,
  onUnpin,
  onComplete,
  onDelete,
  heroPoints,
  onCompletionAnimationEnd,
}: CountdownCardProps) {
  const [timeLeft, setTimeLeft] = useState<TimeRemaining>(() =>
    calculateTimeRemaining(countdown.targetDate)
  );
  const [showCelebration, setShowCelebration] = useState(false);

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

  // Status badge config
  const getStatusBadge = () => {
    if (timeLeft.isExpired) {
      return { label: 'Overdue', className: 'badge-danger' };
    }
    if (timeLeft.days === 0 && timeLeft.hours < 1) {
      return { label: 'Final Hour', className: 'badge-danger' };
    }
    if (timeLeft.days === 0 && timeLeft.hours < 6) {
      return { label: 'Urgent', className: 'badge-warning' };
    }
    if (timeLeft.days === 0 && timeLeft.hours < 24) {
      return { label: 'Due Today', className: 'badge-warning' };
    }
    return { label: 'Active', className: 'badge-cyan' };
  };

  const statusBadge = getStatusBadge();

  // Progress bar class
  const getProgressClass = () => {
    if (urgency === 'danger') return 'progress-danger';
    if (urgency === 'warning') return 'progress-warning';
    return 'progress-cyan';
  };

  // Completed state
  if (countdown.isCompleted) {
    return (
      <>
        <Confetti isActive={showCelebration} color={countdown.color} />
        <div className="card-dark p-6 border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-transparent animate-fade-in">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                {countdown.icon && <span className="text-2xl">{countdown.icon}</span>}
                <h3 className="font-semibold font-display text-lg text-[hsl(var(--text-primary))]">{countdown.title}</h3>
              </div>
              {countdown.description && (
                <p className="text-sm text-[hsl(var(--text-muted))] mt-1">{countdown.description}</p>
              )}
              <div className="mt-4 space-y-1.5">
                <span className="badge-success inline-flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Completed {countdown.completedEarly ? 'early' : 'on time'}
                </span>
                {heroPoints !== undefined && (
                  <p className="text-sm text-emerald-400 font-medium font-mono flex items-center gap-1.5">
                    <span className="text-lg">+{heroPoints}</span> points earned
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => onDelete?.(countdown.id)}
              className="p-2 hover:bg-[hsl(var(--coral-500)/0.1)] rounded-xl transition-colors text-[hsl(var(--text-muted))] hover:text-[hsl(var(--coral-400))]"
              title="Remove"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className={`card-glow p-6 transition-all duration-300 ${urgency === 'danger' ? 'animate-pulse-soft' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {countdown.icon && <span className="text-2xl flex-shrink-0">{countdown.icon}</span>}
            <h3 className="font-semibold font-display text-lg text-[hsl(var(--text-primary))] truncate">{countdown.title}</h3>
            {countdown.isPinned && (
              <span className="text-[hsl(var(--cyan-400))] flex-shrink-0" title="Pinned">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
              </span>
            )}
          </div>
          {countdown.description && (
            <p className="text-sm text-[hsl(var(--text-muted))] mt-1 line-clamp-2">{countdown.description}</p>
          )}
        </div>
        <div className="flex gap-1 flex-shrink-0 ml-2">
          <button
            onClick={() => countdown.isPinned ? onUnpin?.(countdown.id) : onPin?.(countdown.id)}
            className="p-2 hover:bg-[hsl(var(--bg-subtle))] rounded-xl transition-colors text-[hsl(var(--text-muted))] hover:text-[hsl(var(--cyan-400))]"
            title={countdown.isPinned ? 'Unpin' : 'Pin'}
          >
            <svg className="w-5 h-5" fill={countdown.isPinned ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
          </button>
          <button
            onClick={() => onDelete?.(countdown.id)}
            className="p-2 hover:bg-[hsl(var(--coral-500)/0.1)] rounded-xl transition-colors text-[hsl(var(--text-muted))] hover:text-[hsl(var(--coral-400))]"
            title="Delete"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Status Badge */}
      <div className="mb-4">
        <span className={statusBadge.className}>
          {urgency === 'danger' && (
            <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 animate-pulse" />
          )}
          {statusBadge.label}
        </span>
      </div>

      {/* Countdown Display */}
      <div className="flex justify-center items-end gap-1 sm:gap-2 py-4 overflow-hidden">
        <TimeUnit value={timeLeft.days} label="Days" urgency={urgency} />
        <span className="timer-separator">:</span>
        <TimeUnit value={timeLeft.hours} label="Hrs" urgency={urgency} />
        <span className="timer-separator">:</span>
        <TimeUnit value={timeLeft.minutes} label="Min" urgency={urgency} />
        <span className="timer-separator hidden sm:block">:</span>
        <div className="hidden sm:block">
          <TimeUnit value={timeLeft.seconds} label="Sec" urgency={urgency} />
        </div>
      </div>

      {/* Progress Bar */}
      <div className={`mb-4 ${getProgressClass()}`}>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${Math.max(remainingPercent, 2)}%` }}
          />
        </div>
        <div className="flex justify-between items-center mt-1.5">
          <span className="text-xs text-[hsl(var(--text-muted))]">Progress</span>
          <span className={`text-xs font-mono font-medium ${
            urgency === 'danger' ? 'text-[hsl(var(--coral-400))]' :
            urgency === 'warning' ? 'text-[hsl(var(--warning-400))]' :
            'text-[hsl(var(--text-secondary))]'
          }`}>{Math.round(remainingPercent)}% remaining</span>
        </div>
      </div>

      {/* Expired Message */}
      {timeLeft.isExpired && (
        <div className="bg-[hsl(var(--coral-500)/0.1)] border border-[hsl(var(--coral-500)/0.2)] rounded-xl p-3 mb-4">
          <p className="text-sm text-[hsl(var(--coral-400))] font-medium flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Time is up! You can still mark this as complete.
          </p>
        </div>
      )}

      {/* Action Button */}
      <button
        onClick={() => onComplete?.(countdown.id)}
        className={`w-full py-3.5 rounded-xl font-semibold transition-all duration-300 active:scale-[0.98] relative overflow-hidden group ${
          timeLeft.isExpired
            ? 'btn-secondary'
            : 'btn-primary'
        }`}
      >
        {/* Shine effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
        <span className="relative flex items-center justify-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          {timeLeft.isExpired ? 'Mark Complete (Late)' : 'Mark Complete'}
        </span>
      </button>
    </div>
  );
}
