'use client';

import React, { useState, useEffect } from 'react';
import { CountdownCard } from './countdown-card';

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

interface CountdownListProps {
  countdowns: Countdown[];
  isLoading?: boolean;
  onPin?: (id: string) => Promise<void>;
  onUnpin?: (id: string) => Promise<void>;
  onComplete?: (id: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onEdit?: (id: string) => void;
  showArchived?: boolean;
  showCompleted?: boolean;
  completionResult?: {
    countdownId: string;
    heroPoints: number;
  } | null;
}

export function CountdownList({
  countdowns,
  isLoading = false,
  onPin,
  onUnpin,
  onComplete,
  onDelete,
  onEdit,
  showArchived = false,
  showCompleted = true,
  completionResult,
}: CountdownListProps) {
  const [loading, setLoading] = useState<Set<string>>(new Set());

  // Filter countdowns
  let filtered = countdowns;

  if (!showArchived) {
    filtered = filtered.filter((c) => !c.isArchived);
  }

  if (!showCompleted) {
    filtered = filtered.filter((c) => !c.isCompleted);
  }

  // Sort: pinned first, then by target date
  filtered.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    if (a.isCompleted && !b.isCompleted) return 1;
    if (!a.isCompleted && b.isCompleted) return -1;
    return new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime();
  });

  const handleAction = async (id: string, action: () => Promise<void>) => {
    setLoading((prev) => new Set(prev).add(id));
    try {
      await action();
    } finally {
      setLoading((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No countdowns yet</p>
        <p className="text-gray-400 text-sm mt-2">
          Create your first countdown to get started!
        </p>
      </div>
    );
  }

  // Separate pinned and active
  const pinned = filtered.filter((c) => c.isPinned && !c.isCompleted);
  const active = filtered.filter((c) => !c.isPinned && !c.isCompleted);
  const completed = filtered.filter((c) => c.isCompleted);

  return (
    <div className="space-y-6">
      {pinned.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span>📌</span> Pinned
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pinned.map((countdown) => (
              <div key={countdown.id} className="relative">
                {loading.has(countdown.id) && (
                  <div className="absolute inset-0 bg-white/50 rounded-lg flex items-center justify-center z-10">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                  </div>
                )}
                <CountdownCard
                  countdown={countdown}
                  onPin={(id) => handleAction(id, () => onPin?.(id) || Promise.resolve())}
                  onUnpin={(id) => handleAction(id, () => onUnpin?.(id) || Promise.resolve())}
                  onComplete={(id) => handleAction(id, () => onComplete?.(id) || Promise.resolve())}
                  onDelete={(id) => handleAction(id, () => onDelete?.(id) || Promise.resolve())}
                  onEdit={onEdit}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {active.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Active</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {active.map((countdown) => (
              <div key={countdown.id} className="relative">
                {loading.has(countdown.id) && (
                  <div className="absolute inset-0 bg-white/50 rounded-lg flex items-center justify-center z-10">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                  </div>
                )}
                <CountdownCard
                  countdown={countdown}
                  onPin={(id) => handleAction(id, () => onPin?.(id) || Promise.resolve())}
                  onUnpin={(id) => handleAction(id, () => onUnpin?.(id) || Promise.resolve())}
                  onComplete={(id) => handleAction(id, () => onComplete?.(id) || Promise.resolve())}
                  onDelete={(id) => handleAction(id, () => onDelete?.(id) || Promise.resolve())}
                  onEdit={onEdit}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {completed.length > 0 && showCompleted && (
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">✅ Completed</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {completed.map((countdown) => (
              <div key={countdown.id} className="relative">
                {loading.has(countdown.id) && (
                  <div className="absolute inset-0 bg-white/50 rounded-lg flex items-center justify-center z-10">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                  </div>
                )}
                <CountdownCard
                  countdown={countdown}
                  onPin={(id) => handleAction(id, () => onPin?.(id) || Promise.resolve())}
                  onUnpin={(id) => handleAction(id, () => onUnpin?.(id) || Promise.resolve())}
                  onComplete={(id) => handleAction(id, () => onComplete?.(id) || Promise.resolve())}
                  onDelete={(id) => handleAction(id, () => onDelete?.(id) || Promise.resolve())}
                  onEdit={onEdit}
                  heroPoints={
                    completionResult?.countdownId === countdown.id
                      ? completionResult.heroPoints
                      : undefined
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
