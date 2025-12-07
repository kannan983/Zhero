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

interface CountdownCardProps {
  countdown: Countdown;
  onPin?: (id: string) => void;
  onUnpin?: (id: string) => void;
  onComplete?: (id: string) => void;
  onDelete?: (id: string) => void;
  onEdit?: (id: string) => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

function calculateTimeRemaining(targetDate: Date): TimeRemaining {
  const now = new Date();
  const target = new Date(targetDate);
  const diff = target.getTime() - now.getTime();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { days, hours, minutes, seconds, isExpired: false };
}

export function CountdownCard({
  countdown,
  onPin,
  onUnpin,
  onComplete,
  onDelete,
  onEdit,
}: CountdownCardProps) {
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining>(
    calculateTimeRemaining(countdown.targetDate)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining(calculateTimeRemaining(countdown.targetDate));
    }, 1000);

    return () => clearInterval(interval);
  }, [countdown.targetDate]);

  const getBackgroundStyle = () => ({
    backgroundColor: countdown.color,
    opacity: 0.1,
  });

  const getBorderStyle = () => ({
    borderColor: countdown.color,
    borderWidth: countdown.isPinned ? '2px' : '1px',
  });

  if (countdown.isCompleted) {
    return (
      <div
        className="rounded-lg p-4 border"
        style={{ ...getBackgroundStyle(), ...getBorderStyle() }}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-gray-900">
              {countdown.title}
            </h3>
            {countdown.description && (
              <p className="text-sm text-gray-600 mt-1">
                {countdown.description}
              </p>
            )}
            <p className="text-sm text-gray-500 mt-2">
              Completed {countdown.completedEarly ? 'early' : 'on time'}
            </p>
          </div>
          <div className="flex gap-2 ml-4">
            <button
              onClick={() => onEdit?.(countdown.id)}
              className="p-2 hover:bg-gray-100 rounded"
              title="Edit"
            >
              ✏️
            </button>
            <button
              onClick={() => onDelete?.(countdown.id)}
              className="p-2 hover:bg-gray-100 rounded"
              title="Delete"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-lg p-4 border transition-all hover:shadow-md"
      style={getBorderStyle()}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            {countdown.icon && <span className="text-2xl">{countdown.icon}</span>}
            <h3 className="font-semibold text-lg text-gray-900">
              {countdown.title}
            </h3>
            {countdown.isPinned && <span title="Pinned">📌</span>}
          </div>
          {countdown.description && (
            <p className="text-sm text-gray-600 mt-1">
              {countdown.description}
            </p>
          )}
        </div>
        <div className="flex gap-2 ml-4">
          {!countdown.isPinned ? (
            <button
              onClick={() => onPin?.(countdown.id)}
              className="p-2 hover:bg-gray-100 rounded"
              title="Pin"
            >
              📍
            </button>
          ) : (
            <button
              onClick={() => onUnpin?.(countdown.id)}
              className="p-2 hover:bg-gray-100 rounded"
              title="Unpin"
            >
              📌
            </button>
          )}
          <button
            onClick={() => onEdit?.(countdown.id)}
            className="p-2 hover:bg-gray-100 rounded"
            title="Edit"
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete?.(countdown.id)}
            className="p-2 hover:bg-gray-100 rounded"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>

      <div className="bg-white rounded p-3 mb-4">
        <div className="grid grid-cols-4 gap-2 text-center">
          <div>
            <div className="text-2xl font-bold" style={{ color: countdown.color }}>
              {timeRemaining.days}
            </div>
            <div className="text-xs text-gray-500">Days</div>
          </div>
          <div>
            <div className="text-2xl font-bold" style={{ color: countdown.color }}>
              {timeRemaining.hours}
            </div>
            <div className="text-xs text-gray-500">Hours</div>
          </div>
          <div>
            <div className="text-2xl font-bold" style={{ color: countdown.color }}>
              {timeRemaining.minutes}
            </div>
            <div className="text-xs text-gray-500">Minutes</div>
          </div>
          <div>
            <div className="text-2xl font-bold" style={{ color: countdown.color }}>
              {timeRemaining.seconds}
            </div>
            <div className="text-xs text-gray-500">Seconds</div>
          </div>
        </div>
      </div>

      <button
        onClick={() => onComplete?.(countdown.id)}
        className="w-full py-2 rounded font-medium transition-colors"
        style={{
          backgroundColor: countdown.color,
          color: '#ffffff',
        }}
      >
        Mark Complete
      </button>
    </div>
  );
}
