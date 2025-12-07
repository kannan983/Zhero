'use client';

import React, { memo, useEffect, useState, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils';

export interface ConfettiCelebrationProps {
  /** Whether confetti is active */
  isActive: boolean;
  /** Duration of confetti animation in ms (default: 3000) */
  duration?: number;
  /** Number of confetti pieces (default: 100) */
  particleCount?: number;
  /** Callback when celebration ends */
  onComplete?: () => void;
  /** Colors for confetti pieces */
  colors?: string[];
  /** Additional CSS classes */
  className?: string;
}

/**
 * Individual confetti piece configuration
 */
interface ConfettiPiece {
  id: number;
  x: number; // horizontal position %
  delay: number; // animation delay
  duration: number; // fall duration
  color: string;
  size: number;
  rotation: number;
  shape: 'square' | 'circle' | 'triangle';
}

/**
 * Default confetti colors (vibrant celebration palette)
 */
const DEFAULT_COLORS = [
  '#ff0000', // red
  '#00ff00', // green
  '#0000ff', // blue
  '#ffff00', // yellow
  '#ff00ff', // magenta
  '#00ffff', // cyan
  '#ff6600', // orange
  '#9933ff', // purple
  '#ff3399', // pink
  '#00cc66', // teal
];

/**
 * Generate random confetti pieces
 */
function generateConfetti(
  count: number,
  colors: string[]
): ConfettiPiece[] {
  const shapes: ConfettiPiece['shape'][] = ['square', 'circle', 'triangle'];

  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 1000,
    duration: 2000 + Math.random() * 2000,
    color: colors[Math.floor(Math.random() * colors.length)],
    size: 8 + Math.random() * 12,
    rotation: Math.random() * 360,
    shape: shapes[Math.floor(Math.random() * shapes.length)],
  }));
}

/**
 * Individual confetti piece component
 */
interface ConfettiPieceProps {
  piece: ConfettiPiece;
}

const ConfettiPieceComponent = memo(function ConfettiPieceComponent({
  piece,
}: ConfettiPieceProps) {
  const shapeStyles: Record<ConfettiPiece['shape'], React.CSSProperties> = {
    square: {
      width: piece.size,
      height: piece.size,
      backgroundColor: piece.color,
    },
    circle: {
      width: piece.size,
      height: piece.size,
      backgroundColor: piece.color,
      borderRadius: '50%',
    },
    triangle: {
      width: 0,
      height: 0,
      backgroundColor: 'transparent',
      borderLeft: `${piece.size / 2}px solid transparent`,
      borderRight: `${piece.size / 2}px solid transparent`,
      borderBottom: `${piece.size}px solid ${piece.color}`,
    },
  };

  return (
    <div
      className="absolute top-0 pointer-events-none"
      style={{
        left: `${piece.x}%`,
        transform: `rotate(${piece.rotation}deg)`,
        animation: `confetti-fall ${piece.duration}ms ease-in forwards`,
        animationDelay: `${piece.delay}ms`,
        opacity: 0,
        ...shapeStyles[piece.shape],
      }}
      aria-hidden="true"
    />
  );
});

/**
 * ConfettiCelebration Component
 *
 * Displays a festive confetti animation for celebration moments,
 * particularly when a countdown reaches T-0.
 *
 * Features:
 * - Pure CSS animation (no external dependencies)
 * - Customizable colors and particle count
 * - Multiple confetti shapes (squares, circles, triangles)
 * - Respects prefers-reduced-motion
 * - Auto-cleanup after animation completes
 *
 * @example
 * ```tsx
 * const [showConfetti, setShowConfetti] = useState(false);
 *
 * <ConfettiCelebration
 *   isActive={showConfetti}
 *   duration={3000}
 *   onComplete={() => setShowConfetti(false)}
 * />
 * ```
 */
export const ConfettiCelebration = memo(function ConfettiCelebration({
  isActive,
  duration = 3000,
  particleCount = 100,
  onComplete,
  colors = DEFAULT_COLORS,
  className,
}: ConfettiCelebrationProps) {
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const prefersReducedMotion = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  // Check for reduced motion preference
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      prefersReducedMotion.current = mediaQuery.matches;

      const handler = (e: MediaQueryListEvent) => {
        prefersReducedMotion.current = e.matches;
      };

      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, []);

  // Handle activation/deactivation
  useEffect(() => {
    if (isActive && !prefersReducedMotion.current) {
      // Generate new confetti pieces
      setConfetti(generateConfetti(particleCount, colors));
      setIsVisible(true);

      // Schedule cleanup
      timeoutRef.current = setTimeout(() => {
        setIsVisible(false);
        setConfetti([]);
        onComplete?.();
      }, duration + 1000); // Extra time for last pieces to fall
    } else if (!isActive) {
      // Cancel any pending cleanup
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setIsVisible(false);
      setConfetti([]);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isActive, duration, particleCount, colors, onComplete]);

  // Don't render if not visible or reduced motion
  if (!isVisible || prefersReducedMotion.current) {
    // For reduced motion, show a simple flash instead
    if (isActive && prefersReducedMotion.current) {
      return (
        <div
          className={cn(
            'fixed inset-0 z-50 pointer-events-none',
            'bg-yellow-200/30',
            className
          )}
          style={{ animation: 'flash 0.5s ease-out' }}
          role="presentation"
          aria-label="Celebration"
        />
      );
    }
    return null;
  }

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 pointer-events-none overflow-hidden',
        className
      )}
      role="presentation"
      aria-label="Confetti celebration"
    >
      {confetti.map((piece) => (
        <ConfettiPieceComponent key={piece.id} piece={piece} />
      ))}
    </div>
  );
});

ConfettiCelebration.displayName = 'ConfettiCelebration';

/**
 * Hook for managing confetti celebration state
 */
export function useConfetti(duration: number = 3000) {
  const [isActive, setIsActive] = useState(false);

  const trigger = useCallback(() => {
    setIsActive(true);
  }, []);

  const stop = useCallback(() => {
    setIsActive(false);
  }, []);

  const handleComplete = useCallback(() => {
    setIsActive(false);
  }, []);

  return {
    isActive,
    trigger,
    stop,
    handleComplete,
    ConfettiComponent: (
      <ConfettiCelebration
        isActive={isActive}
        duration={duration}
        onComplete={handleComplete}
      />
    ),
  };
}

export default ConfettiCelebration;
