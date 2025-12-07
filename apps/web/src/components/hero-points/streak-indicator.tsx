'use client';

import { useEffect, useState } from 'react';
import { trpc } from '@/trpc/client';
import { Flame } from 'lucide-react';

interface StreakIndicatorProps {
  compact?: boolean;
}

export function StreakIndicator({ compact = false }: StreakIndicatorProps) {
  const [mounted, setMounted] = useState(false);
  const { data: streakData, isLoading, error } = trpc.heroPoints.streak.useQuery();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isLoading) {
    return (
      <div className="inline-flex items-center gap-2 animate-pulse">
        <Flame className="w-5 h-5" />
        <span className="text-sm font-semibold">--</span>
      </div>
    );
  }

  if (error || !streakData?.data) {
    return null;
  }

  const { current, longest, bonusAvailableIn } = streakData.data;
  const isStreakActive = current > 0;

  if (compact) {
    return (
      <div className="inline-flex items-center gap-1">
        <Flame
          className={`w-4 h-4 ${
            isStreakActive ? 'text-orange-500 fill-orange-500' : 'text-gray-300'
          }`}
        />
        <span className={`text-xs font-semibold ${
          isStreakActive ? 'text-orange-600' : 'text-gray-500'
        }`}>
          {current}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Flame
              className={`w-5 h-5 ${
                isStreakActive ? 'text-orange-500 fill-orange-500' : 'text-gray-300'
              }`}
            />
            <span className="font-semibold text-gray-700">Current Streak</span>
          </div>
          <span className={`text-lg font-bold ${
            isStreakActive ? 'text-orange-600' : 'text-gray-500'
          }`}>
            {current}
          </span>
        </div>
        <p className="text-xs text-gray-500">
          {isStreakActive
            ? `${bonusAvailableIn} more completion${bonusAvailableIn > 1 ? 's' : ''} until bonus`
            : 'Complete a countdown early to start a streak'}
        </p>
      </div>

      <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
        <span className="text-xs font-medium text-gray-600">Personal Best</span>
        <span className="text-lg font-bold text-gray-900">{longest}</span>
      </div>

      {current > 0 && (
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div
            className="bg-orange-500 h-1 rounded-full transition-all duration-300"
            style={{ width: `${(current / (current + bonusAvailableIn)) * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}
