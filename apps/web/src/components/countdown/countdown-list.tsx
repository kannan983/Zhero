'use client';

import React, { useState } from 'react';
import { CountdownCard } from './countdown-card';
import { CountdownListItem } from './countdown-list-item';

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
  viewMode?: 'grid' | 'list';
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
  viewMode = 'grid',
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
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-[hsl(var(--cyan-400))] border-t-transparent"></div>
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-[hsl(var(--text-secondary))] text-lg">No countdowns yet</p>
        <p className="text-[hsl(var(--text-muted))] text-sm mt-2">
          Create your first countdown to get started!
        </p>
      </div>
    );
  }

  const renderCountdown = (countdown: Countdown) => {
    const isItemLoading = loading.has(countdown.id);

    if (viewMode === 'list') {
      return (
        <div key={countdown.id} className="relative">
          {isItemLoading && (
            <div className="absolute inset-0 bg-[hsl(var(--bg-base)/0.5)] rounded-xl flex items-center justify-center z-10 backdrop-blur-sm">
              <div className="animate-spin rounded-full h-6 w-6 border-2 border-[hsl(var(--cyan-400))] border-t-transparent"></div>
            </div>
          )}
          <CountdownListItem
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
      );
    }

    return (
      <div key={countdown.id} className="relative">
        {isItemLoading && (
          <div className="absolute inset-0 bg-[hsl(var(--bg-base)/0.5)] rounded-xl flex items-center justify-center z-10 backdrop-blur-sm">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-[hsl(var(--cyan-400))] border-t-transparent"></div>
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
    );
  };

  const containerClass = viewMode === 'grid'
    ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
    : 'flex flex-col gap-3';

  return (
    <div className={containerClass}>
      {filtered.map(renderCountdown)}
    </div>
  );
}
