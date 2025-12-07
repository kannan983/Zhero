'use client';

import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';

interface PointsAwardAnimationProps {
  points: number;
  breakdown: {
    earlyCompletion: number;
    streakBonus: number;
    firstCompletion: number;
  };
  onAnimationComplete?: () => void;
}

export function PointsAwardAnimation({
  points,
  breakdown,
  onAnimationComplete,
}: PointsAwardAnimationProps) {
  const [showAnimation, setShowAnimation] = useState(true);

  useEffect(() => {
    if (!showAnimation) return;

    const timer = setTimeout(() => {
      setShowAnimation(false);
      onAnimationComplete?.();
    }, 3000);

    return () => clearTimeout(timer);
  }, [showAnimation, onAnimationComplete]);

  if (!showAnimation) {
    return null;
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
      <div className="flex flex-col items-center gap-4 animate-bounce">
        {/* Main points display */}
        <div className="relative">
          <div className="absolute inset-0 bg-yellow-200 rounded-full blur-lg opacity-50" />
          <div className="relative bg-gradient-to-br from-yellow-300 to-amber-400 rounded-full w-24 h-24 flex items-center justify-center shadow-lg">
            <div className="flex flex-col items-center">
              <Star className="w-8 h-8 text-white fill-white mb-1" />
              <span className="text-3xl font-bold text-white">+{points}</span>
            </div>
          </div>
        </div>

        {/* Breakdown */}
        <div className="space-y-2 text-center">
          {breakdown.earlyCompletion > 0 && (
            <div className="text-sm font-semibold text-yellow-700">
              Early completion: +{breakdown.earlyCompletion}
            </div>
          )}
          {breakdown.firstCompletion > 0 && (
            <div className="text-sm font-semibold text-amber-700">
              First completion: +{breakdown.firstCompletion}
            </div>
          )}
          {breakdown.streakBonus > 0 && (
            <div className="text-sm font-bold text-orange-600 animate-pulse">
              Streak bonus: +{breakdown.streakBonus}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
