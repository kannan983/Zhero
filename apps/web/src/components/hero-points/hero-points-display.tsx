'use client';

import React, { useEffect, useState } from 'react';
import { trpc } from '@/trpc/client';
import { Star, Award } from 'lucide-react';

interface HeroPointsDisplayProps {
  compact?: boolean;
  showLevel?: boolean;
}

interface Level {
  name: string;
  minPoints: number;
  icon: string;
  color: string;
}

const LEVELS: Level[] = [
  { name: 'Novice', minPoints: 0, icon: '🌱', color: 'bg-green-50 border-green-200' },
  { name: 'Apprentice', minPoints: 10, icon: '📚', color: 'bg-blue-50 border-blue-200' },
  { name: 'Warrior', minPoints: 25, icon: '⚔️', color: 'bg-purple-50 border-purple-200' },
  { name: 'Champion', minPoints: 50, icon: '👑', color: 'bg-amber-50 border-amber-200' },
  { name: 'Legend', minPoints: 100, icon: '✨', color: 'bg-yellow-50 border-yellow-200' },
];

function getLevelForPoints(points: number): Level {
  let level = LEVELS[0];
  for (const lvl of LEVELS) {
    if (points >= lvl.minPoints) {
      level = lvl;
    } else {
      break;
    }
  }
  return level;
}

function getProgressToNextLevel(points: number): { current: number; next: number; progress: number } {
  const currentLevel = getLevelForPoints(points);
  const currentLevelIndex = LEVELS.indexOf(currentLevel);

  if (currentLevelIndex === LEVELS.length - 1) {
    // Already at max level
    return { current: points, next: currentLevel.minPoints, progress: 100 };
  }

  const nextLevel = LEVELS[currentLevelIndex + 1];
  const pointsInLevel = points - currentLevel.minPoints;
  const pointsNeededForLevel = nextLevel.minPoints - currentLevel.minPoints;
  const progress = Math.round((pointsInLevel / pointsNeededForLevel) * 100);

  return {
    current: pointsInLevel,
    next: pointsNeededForLevel,
    progress: Math.min(progress, 100),
  };
}

export function HeroPointsDisplay({
  compact = false,
  showLevel = true,
}: HeroPointsDisplayProps) {
  const [mounted, setMounted] = useState(false);
  const { data: totalData, isLoading, error } = trpc.heroPoints.total.useQuery();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isLoading) {
    return (
      <div className={`inline-flex items-center gap-2 ${compact ? 'px-2 py-1' : 'px-4 py-2'} rounded-lg bg-gray-100 animate-pulse`}>
        <Star className="w-4 h-4" />
        <span className={`font-semibold ${compact ? 'text-xs' : 'text-sm'}`}>--</span>
      </div>
    );
  }

  if (error || totalData === undefined) {
    return null;
  }

  const points = totalData.data ?? 0;
  const level = getLevelForPoints(points);
  const progression = getProgressToNextLevel(points);

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 px-2 py-1 rounded-lg bg-yellow-50 border border-yellow-200">
        <Star className="w-4 h-4 text-yellow-600 fill-yellow-600" />
        <span className="text-xs font-semibold text-yellow-900">{points}</span>
      </div>
    );
  }

  return (
    <div className={`rounded-lg border p-4 ${level.color}`}>
      {/* Header with points and level icon */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{level.icon}</div>
          <div>
            <p className="text-xs font-medium text-gray-600">Current Level</p>
            <p className="text-lg font-bold text-gray-900">{level.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-white rounded-lg px-3 py-1.5 shadow-sm">
          <Star className="w-4 h-4 text-yellow-600 fill-yellow-600" />
          <span className="font-bold text-gray-900">{points}</span>
        </div>
      </div>

      {/* Progress bar to next level */}
      {progression.progress < 100 && (
        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-gray-600">
              {progression.current} / {progression.next} points
            </p>
            <p className="text-xs font-medium text-gray-700">
              {progression.progress}%
            </p>
          </div>
          <div className="w-full bg-white bg-opacity-60 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progression.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Max level message */}
      {progression.progress === 100 && (
        <div className="flex items-center gap-2 text-sm">
          <Award className="w-4 h-4 text-amber-600" />
          <p className="font-medium text-gray-700">Maximum level reached!</p>
        </div>
      )}
    </div>
  );
}
