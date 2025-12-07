'use client';

import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Plant, MemoizedPlant } from './plant';
import type { CountdownForPlant } from '@/lib/garden';

export interface GardenLayoutProps {
  /** Array of countdowns to display as plants */
  countdowns: CountdownForPlant[];
  /** Featured/pinned countdown ID (displayed larger) */
  featuredId?: string;
  /** Size of regular plants */
  plantSize?: 'sm' | 'md' | 'lg';
  /** Whether to show plant titles */
  showTitles?: boolean;
  /** Whether to enable animations */
  animate?: boolean;
  /** Click handler for plant */
  onPlantClick?: (countdown: CountdownForPlant) => void;
  /** Handler when a plant reaches zero */
  onPlantZero?: (countdown: CountdownForPlant) => void;
  /** Layout mode */
  layout?: 'grid' | 'organic' | 'rows';
  /** Additional CSS classes */
  className?: string;
}

/**
 * Garden layout component for arranging plants
 * Supports grid, organic (natural), and row layouts
 */
export function GardenLayout({
  countdowns,
  featuredId,
  plantSize = 'md',
  showTitles = true,
  animate = true,
  onPlantClick,
  onPlantZero,
  layout = 'grid',
  className,
}: GardenLayoutProps) {
  // Separate featured and regular plants
  const { featured, regular } = useMemo(() => {
    const featuredCountdown = countdowns.find((c) => c.id === featuredId);
    const regularCountdowns = countdowns.filter((c) => c.id !== featuredId);

    // Sort regular by pinned first, then by urgency (closer deadline first)
    regularCountdowns.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime();
    });

    return {
      featured: featuredCountdown,
      regular: regularCountdowns,
    };
  }, [countdowns, featuredId]);

  // Calculate organic positions for natural layout
  const organicPositions = useMemo(() => {
    if (layout !== 'organic') return [];

    return regular.map((_, index) => {
      // Create a somewhat random but deterministic position
      const row = Math.floor(index / 4);
      const col = index % 4;
      const offsetX = (Math.sin(index * 1.5) * 15);
      const offsetY = (Math.cos(index * 2) * 10);

      return {
        x: 15 + col * 22 + offsetX,
        y: 30 + row * 25 + offsetY,
        z: Math.floor(Math.random() * 3), // depth layer
      };
    });
  }, [regular, layout]);

  if (countdowns.length === 0) {
    return (
      <div className={cn('garden-layout-empty flex items-center justify-center h-64', className)}>
        <div className="text-center text-gray-500">
          <p className="text-lg mb-2">Your garden is empty</p>
          <p className="text-sm">Create a countdown to plant your first seed!</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'garden-layout relative w-full min-h-[300px]',
        layout === 'grid' && 'garden-layout-grid',
        layout === 'organic' && 'garden-layout-organic',
        layout === 'rows' && 'garden-layout-rows',
        className
      )}
    >
      {/* Featured plant */}
      {featured && (
        <div className="featured-plant-container flex justify-center mb-8">
          <Plant
            countdown={featured}
            size="xl"
            featured={true}
            showTitle={showTitles}
            animate={animate}
            onClick={onPlantClick}
            onZero={onPlantZero}
          />
        </div>
      )}

      {/* Regular plants */}
      {layout === 'grid' && (
        <div className="garden-grid grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 p-4">
          {regular.map((countdown) => (
            <MemoizedPlant
              key={countdown.id}
              countdown={countdown}
              size={plantSize}
              showTitle={showTitles}
              animate={animate}
              onClick={onPlantClick}
              onZero={onPlantZero}
            />
          ))}
        </div>
      )}

      {layout === 'organic' && (
        <div className="garden-organic relative h-[400px]">
          {regular.map((countdown, index) => {
            const pos = organicPositions[index];
            return (
              <div
                key={countdown.id}
                className="absolute transition-all duration-300"
                style={{
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                  zIndex: pos.z,
                  transform: `scale(${1 - pos.z * 0.1})`,
                }}
              >
                <MemoizedPlant
                  countdown={countdown}
                  size={plantSize}
                  showTitle={showTitles}
                  animate={animate}
                  onClick={onPlantClick}
                  onZero={onPlantZero}
                />
              </div>
            );
          })}
        </div>
      )}

      {layout === 'rows' && (
        <div className="garden-rows flex flex-wrap justify-center gap-6 p-4">
          {regular.map((countdown) => (
            <MemoizedPlant
              key={countdown.id}
              countdown={countdown}
              size={plantSize}
              showTitle={showTitles}
              animate={animate}
              onClick={onPlantClick}
              onZero={onPlantZero}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Mini garden layout for compact views (e.g., dashboard widget)
 */
export function MiniGardenLayout({
  countdowns,
  maxVisible = 5,
  onPlantClick,
  className,
}: {
  countdowns: CountdownForPlant[];
  maxVisible?: number;
  onPlantClick?: (countdown: CountdownForPlant) => void;
  className?: string;
}) {
  const visibleCountdowns = useMemo(() => {
    // Sort by urgency and take top N
    return [...countdowns]
      .filter((c) => !c.isCompleted)
      .sort((a, b) => {
        // Pinned first
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        // Then by deadline
        return new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime();
      })
      .slice(0, maxVisible);
  }, [countdowns, maxVisible]);

  const remainingCount = countdowns.length - visibleCountdowns.length;

  return (
    <div className={cn('mini-garden flex items-end gap-2 h-20', className)}>
      {visibleCountdowns.map((countdown) => (
        <MemoizedPlant
          key={countdown.id}
          countdown={countdown}
          size="sm"
          showTitle={false}
          animate={true}
          onClick={onPlantClick}
        />
      ))}
      {remainingCount > 0 && (
        <div className="remaining-count flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full text-sm text-gray-500">
          +{remainingCount}
        </div>
      )}
    </div>
  );
}

/**
 * Garden row component for horizontal scrolling
 */
export function GardenRow({
  countdowns,
  title,
  onPlantClick,
  onPlantZero,
  className,
}: {
  countdowns: CountdownForPlant[];
  title?: string;
  onPlantClick?: (countdown: CountdownForPlant) => void;
  onPlantZero?: (countdown: CountdownForPlant) => void;
  className?: string;
}) {
  return (
    <div className={cn('garden-row', className)}>
      {title && (
        <h3 className="text-sm font-medium text-gray-600 mb-2 px-4">{title}</h3>
      )}
      <div className="flex gap-4 overflow-x-auto pb-4 px-4 scrollbar-thin scrollbar-thumb-gray-300">
        {countdowns.map((countdown) => (
          <div key={countdown.id} className="flex-shrink-0">
            <MemoizedPlant
              countdown={countdown}
              size="md"
              showTitle={true}
              animate={true}
              onClick={onPlantClick}
              onZero={onPlantZero}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
