'use client';

import React, { useEffect, useState } from 'react';
import { trpc } from '@/trpc/client';
import { cn } from '@/lib/utils';

interface HeroPointsBadgeProps {
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function HeroPointsBadge({
  showLabel = true,
  size = 'md',
  className,
}: HeroPointsBadgeProps) {
  const [mounted, setMounted] = useState(false);
  const { data: totalData, isLoading, error } = trpc.heroPoints.total.useQuery();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isLoading) {
    return (
      <div className={cn(
        'inline-flex items-center gap-2 rounded-xl bg-[hsl(var(--bg-elevated))] animate-pulse border border-[hsl(var(--border-subtle))]',
        size === 'sm' && 'px-2.5 py-1',
        size === 'md' && 'px-3.5 py-1.5',
        size === 'lg' && 'px-4 py-2',
        className
      )}>
        <span className={cn(
          'inline-flex items-center justify-center rounded-lg bg-[hsl(var(--cyan-400)/0.2)]',
          size === 'sm' && 'w-5 h-5 text-xs',
          size === 'md' && 'w-6 h-6 text-sm',
          size === 'lg' && 'w-7 h-7 text-base'
        )}>
          <svg className="w-3 h-3 text-[hsl(var(--cyan-400))]" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </span>
        {showLabel && (
          <span className={cn(
            'font-semibold font-mono text-[hsl(var(--text-muted))]',
            size === 'sm' && 'text-xs',
            size === 'md' && 'text-sm',
            size === 'lg' && 'text-base'
          )}>
            --
          </span>
        )}
      </div>
    );
  }

  if (error) {
    return null;
  }

  const points = totalData?.data ?? 0;

  // Determine badge level based on points - dark theme colors
  const getBadgeConfig = (pts: number) => {
    if (pts >= 10000) {
      return {
        bg: 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500',
        textColor: 'text-amber-950',
        iconBg: 'bg-amber-950/20',
        icon: 'crown',
        glow: 'shadow-[0_0_20px_hsl(var(--warning-500)/0.4)]',
        label: 'Legend',
      };
    }
    if (pts >= 5000) {
      return {
        bg: 'bg-gradient-to-r from-violet-500 via-purple-500 to-violet-500',
        textColor: 'text-white',
        iconBg: 'bg-white/20',
        icon: 'diamond',
        glow: 'shadow-[0_0_20px_rgba(139,92,246,0.4)]',
        label: 'Diamond',
      };
    }
    if (pts >= 1000) {
      return {
        bg: 'bg-gradient-to-r from-[hsl(var(--cyan-500))] via-[hsl(var(--cyan-400))] to-[hsl(var(--cyan-500))]',
        textColor: 'text-[hsl(var(--bg-base))]',
        iconBg: 'bg-[hsl(var(--bg-base)/0.2)]',
        icon: 'star',
        glow: 'glow-cyan',
        label: 'Platinum',
      };
    }
    if (pts >= 100) {
      return {
        bg: 'bg-gradient-to-r from-emerald-500 via-green-400 to-emerald-500',
        textColor: 'text-emerald-950',
        iconBg: 'bg-emerald-950/20',
        icon: 'bolt',
        glow: 'shadow-[0_0_20px_hsl(var(--success-500)/0.4)]',
        label: 'Rising',
      };
    }
    return {
      bg: 'bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--cyan-400)/0.3)]',
      textColor: 'text-[hsl(var(--cyan-400))]',
      iconBg: 'bg-[hsl(var(--cyan-400)/0.15)]',
      icon: 'bolt',
      glow: '',
      label: 'Starter',
    };
  };

  const config = getBadgeConfig(points);

  const renderIcon = () => {
    switch (config.icon) {
      case 'crown':
        return (
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 2L5 8l-3-2 2 10h12l2-10-3 2-5-6z" />
          </svg>
        );
      case 'diamond':
        return (
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 2l-8 8 8 8 8-8-8-8z" />
          </svg>
        );
      case 'star':
        return (
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      default:
        return (
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-xl',
        config.bg,
        config.glow,
        size === 'sm' && 'px-2.5 py-1',
        size === 'md' && 'px-3.5 py-1.5',
        size === 'lg' && 'px-4 py-2',
        'transition-all duration-300 hover:scale-105 cursor-default',
        className
      )}
    >
      {/* Icon container */}
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-lg',
          config.iconBg,
          config.textColor,
          size === 'sm' && 'w-5 h-5 text-sm',
          size === 'md' && 'w-6 h-6 text-base',
          size === 'lg' && 'w-7 h-7 text-lg'
        )}
      >
        {renderIcon()}
      </span>

      {/* Points count */}
      {showLabel && (
        <span
          className={cn(
            'font-bold font-mono tabular-nums',
            config.textColor,
            size === 'sm' && 'text-xs',
            size === 'md' && 'text-sm',
            size === 'lg' && 'text-base'
          )}
        >
          {points.toLocaleString()}
        </span>
      )}
    </div>
  );
}
