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
  color: string;
  isExpired?: boolean;
  urgency?: 'normal' | 'warning' | 'danger';
  pulseSeconds?: boolean;
}

function TimeUnit({
  value,
  label,
  color,
  isExpired = false,
  urgency = 'normal',
  pulseSeconds = false,
}: TimeUnitProps) {
  const getBgColor = () => {
    if (isExpired) return '#FEE2E2'; // red-100
    switch (urgency) {
      case 'danger':
        return '#FEE2E2'; // red-100
      case 'warning':
        return '#FEF3C7'; // yellow-100
      default:
        return `${color}15`;
    }
  };

  const getTextColor = () => {
    if (isExpired) return '#B91C1C'; // red-700
    switch (urgency) {
      case 'danger':
        return '#DC2626'; // red-600
      case 'warning':
        return '#D97706'; // amber-600
      default:
        return color;
    }
  };

  // Slow breathing animation only for warning/danger states (accessibility-friendly)
  const breathingStyle = pulseSeconds && urgency !== 'normal' ? {
    animation: 'breathe 3s ease-in-out infinite',
  } : {};

  return (
    <div className="flex flex-col items-center">
      <style jsx>{`
        @keyframes breathe {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.85; transform: scale(0.98); }
        }
      `}</style>
      <div
        className="text-3xl font-bold tabular-nums min-w-[60px] text-center py-2 px-3 rounded-lg transition-all duration-300"
        style={{
          backgroundColor: getBgColor(),
          color: getTextColor(),
          ...breathingStyle,
        }}
      >
        {String(value).padStart(2, '0')}
      </div>
      <span className="text-xs text-gray-500 mt-1 uppercase tracking-wide">{label}</span>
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
  const [prevSeconds, setPrevSeconds] = useState(timeLeft.seconds);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const next = calculateTimeRemaining(countdown.targetDate);
        setPrevSeconds(prev.seconds);
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown.targetDate]);

  // Calculate time REMAINING percentage (100% → 0% as deadline approaches)
  // This gives a sense of urgency - bar depletes as time runs out
  const targetTime = new Date(countdown.targetDate).getTime();
  const createdTime = countdown.createdAt ? new Date(countdown.createdAt).getTime() : 0;
  const nowTime = new Date().getTime();
  const totalDuration = targetTime - createdTime;
  const remaining = targetTime - nowTime;

  // Calculate remaining percentage (starts at 100%, goes to 0%)
  let remainingPercent: number;
  if (!createdTime || totalDuration <= 0 || isNaN(totalDuration)) {
    // Fallback: show remaining based on hours left
    const hoursLeft = timeLeft.totalSeconds / 3600;
    if (hoursLeft < 1) remainingPercent = 5;
    else if (hoursLeft < 6) remainingPercent = 20;
    else if (hoursLeft < 24) remainingPercent = 40;
    else if (hoursLeft < 72) remainingPercent = 60;
    else remainingPercent = 80;
  } else {
    remainingPercent = Math.min(100, Math.max(0, (remaining / totalDuration) * 100));
  }

  // If expired, show 0%
  if (timeLeft.isExpired) {
    remainingPercent = 0;
  }

  // Determine status and urgency
  const getStatusAndUrgency = () => {
    if (timeLeft.isExpired) {
      return {
        status: { label: 'Expired', color: 'bg-red-100 text-red-700' },
        urgency: 'danger' as const,
      };
    }
    if (timeLeft.days === 0 && timeLeft.hours < 1) {
      return {
        status: { label: 'Less than 1h', color: 'bg-red-100 text-red-700' },
        urgency: 'danger' as const,
      };
    }
    if (timeLeft.days === 0 && timeLeft.hours < 6) {
      return {
        status: { label: 'Less than 6h', color: 'bg-orange-100 text-orange-700' },
        urgency: 'warning' as const,
      };
    }
    if (timeLeft.days === 0 && timeLeft.hours < 24) {
      return {
        status: { label: 'Less than 24h', color: 'bg-yellow-100 text-yellow-700' },
        urgency: 'warning' as const,
      };
    }
    return {
      status: { label: 'On Track', color: 'bg-green-100 text-green-700' },
      urgency: 'normal' as const,
    };
  };

  const { status, urgency } = getStatusAndUrgency();
  const pulseSeconds = timeLeft.seconds !== prevSeconds && urgency !== 'normal';

  if (countdown.isCompleted) {
    return (
      <>
        <Confetti isActive={showCelebration} color={countdown.color} />
        <div
          className="rounded-xl p-5 border-2 bg-gradient-to-br from-green-50 to-emerald-50 animate-in fade-in zoom-in-95 duration-500"
          style={{ borderColor: countdown.color }}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                {countdown.icon && <span className="text-2xl">{countdown.icon}</span>}
                <h3 className="font-semibold text-lg text-gray-900">{countdown.title}</h3>
                <span className="text-2xl">✨</span>
              </div>
              {countdown.description && (
                <p className="text-sm text-gray-600 mt-1">{countdown.description}</p>
              )}
              <div className="mt-3 space-y-1">
                <p className="text-sm font-medium text-green-700">
                  ✓ Completed {countdown.completedEarly ? 'early' : 'on time'}
                </p>
                {heroPoints !== undefined && (
                  <p className="text-sm text-green-600 animate-bounce">
                    +{heroPoints} hero point{heroPoints !== 1 ? 's' : ''} earned
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => onDelete?.(countdown.id)}
              className="p-2 hover:bg-green-200 rounded-lg transition-colors"
              title="Delete"
            >
              🗑️
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div
      className={`rounded-xl p-5 border-2 transition-all ${
        timeLeft.isExpired
          ? 'bg-red-50 hover:shadow-md'
          : 'bg-white hover:shadow-lg'
      }`}
      style={{
        borderColor: timeLeft.isExpired ? '#DC2626' : countdown.color,
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {countdown.icon && <span className="text-2xl">{countdown.icon}</span>}
            <h3 className="font-semibold text-lg text-gray-900">{countdown.title}</h3>
            {countdown.isPinned && <span title="Pinned">📌</span>}
            <span className={`text-xs px-2 py-1 rounded-full ${status.color}`}>
              {status.label}
            </span>
          </div>
          {countdown.description && (
            <p className="text-sm text-gray-600 mt-1">{countdown.description}</p>
          )}
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => countdown.isPinned ? onUnpin?.(countdown.id) : onPin?.(countdown.id)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title={countdown.isPinned ? 'Unpin' : 'Pin'}
          >
            {countdown.isPinned ? '📌' : '📍'}
          </button>
          <button
            onClick={() => onDelete?.(countdown.id)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>

      {/* Countdown Display */}
      <div className="flex justify-center gap-3 py-4">
        <TimeUnit
          value={timeLeft.days}
          label="Days"
          color={countdown.color}
          isExpired={timeLeft.isExpired}
          urgency={urgency}
        />
        <span
          className={`text-2xl font-bold self-start mt-2 transition-colors duration-300 ${
            urgency === 'danger' ? 'text-red-400' : 'text-gray-300'
          }`}
        >
          :
        </span>
        <TimeUnit
          value={timeLeft.hours}
          label="Hours"
          color={countdown.color}
          isExpired={timeLeft.isExpired}
          urgency={urgency}
        />
        <span
          className={`text-2xl font-bold self-start mt-2 transition-colors duration-300 ${
            urgency === 'danger' ? 'text-red-400' : 'text-gray-300'
          }`}
        >
          :
        </span>
        <TimeUnit
          value={timeLeft.minutes}
          label="Mins"
          color={countdown.color}
          isExpired={timeLeft.isExpired}
          urgency={urgency}
        />
        <span
          className={`text-2xl font-bold self-start mt-2 transition-colors duration-300 ${
            urgency === 'danger' ? 'text-red-400' : 'text-gray-300'
          }`}
        >
          :
        </span>
        <TimeUnit
          value={timeLeft.seconds}
          label="Secs"
          color={countdown.color}
          isExpired={timeLeft.isExpired}
          urgency={urgency}
          pulseSeconds={pulseSeconds}
        />
      </div>

      {/* Progress Bar - shows time REMAINING (depletes as deadline approaches) */}
      <div className="mb-4">
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${Math.max(remainingPercent, 2)}%`,
              backgroundColor:
                urgency === 'danger'
                  ? '#DC2626'
                  : urgency === 'warning'
                    ? '#F59E0B'
                    : countdown.color,
            }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1 text-right">{Math.round(remainingPercent)}% remaining</p>
      </div>

      {/* Expired State Message */}
      {timeLeft.isExpired && (
        <div className="bg-red-100 border border-red-300 rounded-lg p-3 mb-4">
          <p className="text-sm text-red-700 font-medium">Time is up!</p>
          <p className="text-xs text-red-600 mt-1">You can still mark this as complete.</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => onComplete?.(countdown.id)}
          className={`flex-1 py-3 rounded-lg font-medium text-white transition-all hover:opacity-90 active:scale-[0.98] ${
            timeLeft.isExpired
              ? 'bg-orange-600 hover:bg-orange-700'
              : ''
          }`}
          style={!timeLeft.isExpired ? { backgroundColor: countdown.color } : undefined}
        >
          {timeLeft.isExpired ? 'Mark Complete (Late)' : 'Mark Complete'}
        </button>
      </div>
    </div>
  );
}
