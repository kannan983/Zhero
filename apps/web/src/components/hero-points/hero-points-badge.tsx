'use client';

import React, { useEffect, useState } from 'react';
import { trpc } from '@/trpc/client';
import { Star } from 'lucide-react';

interface HeroPointsBadgeProps {
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function HeroPointsBadge({
  showLabel = true,
  size = 'md',
}: HeroPointsBadgeProps) {
  const [mounted, setMounted] = useState(false);
  const { data: totalData, isLoading, error } = trpc.heroPoints.total.useQuery();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isLoading) {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-yellow-100 to-amber-100 animate-pulse`}>
        <Star className="w-4 h-4" />
        {showLabel && <span className="text-sm font-semibold">--</span>}
      </div>
    );
  }

  if (error) {
    return null;
  }

  const points = totalData?.data ?? 0;

  const sizeStyles = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-yellow-100 to-amber-100 ${sizeStyles[size]}`}
    >
      <Star className={`w-${size === 'sm' ? 3 : size === 'lg' ? 5 : 4} h-${size === 'sm' ? 3 : size === 'lg' ? 5 : 4} text-yellow-600 fill-yellow-600`} />
      {showLabel && (
        <span className="font-semibold text-yellow-900">{points}</span>
      )}
    </div>
  );
}
