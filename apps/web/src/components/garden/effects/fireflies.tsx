'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';

export interface FirefliesProps {
  /** Number of fireflies */
  count?: number;
  /** Firefly color (default: warm yellow) */
  color?: string;
  /** Whether fireflies are active */
  active?: boolean;
  /** Maximum glow size */
  maxGlowSize?: number;
  /** Additional CSS classes */
  className?: string;
}

interface Firefly {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  phase: number;
  speedX: number;
  speedY: number;
  glowPhase: number;
}

/**
 * Fireflies effect for night garden mode
 * Uses Canvas for performance with many particles
 */
export function Fireflies({
  count = 20,
  color = '#fde68a',
  active = true,
  maxGlowSize = 15,
  className,
}: FirefliesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const firefliesRef = useRef<Firefly[]>([]);
  const animationRef = useRef<number>();
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Initialize fireflies
  const initFireflies = useCallback((width: number, height: number) => {
    const flies: Firefly[] = [];
    for (let i = 0; i < count; i++) {
      flies.push({
        id: i,
        x: Math.random() * width,
        y: Math.random() * height,
        size: 2 + Math.random() * 3,
        opacity: 0,
        phase: Math.random() * Math.PI * 2,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        glowPhase: Math.random() * Math.PI * 2,
      });
    }
    firefliesRef.current = flies;
  }, [count]);

  // Handle resize
  useEffect(() => {
    const updateDimensions = () => {
      if (canvasRef.current?.parentElement) {
        const { clientWidth, clientHeight } = canvasRef.current.parentElement;
        setDimensions({ width: clientWidth, height: clientHeight });
        initFireflies(clientWidth, clientHeight);
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [initFireflies]);

  // Animation loop
  useEffect(() => {
    if (!active || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      firefliesRef.current.forEach((fly) => {
        // Update position with smooth movement
        fly.x += fly.speedX + Math.sin(fly.phase) * 0.3;
        fly.y += fly.speedY + Math.cos(fly.phase) * 0.2;
        fly.phase += 0.02;
        fly.glowPhase += 0.03;

        // Wrap around edges
        if (fly.x < 0) fly.x = dimensions.width;
        if (fly.x > dimensions.width) fly.x = 0;
        if (fly.y < 0) fly.y = dimensions.height;
        if (fly.y > dimensions.height) fly.y = 0;

        // Calculate glow intensity (pulsing effect)
        const glowIntensity = (Math.sin(fly.glowPhase) + 1) / 2;
        fly.opacity = 0.3 + glowIntensity * 0.7;

        // Draw glow
        const glowSize = fly.size * 2 + glowIntensity * maxGlowSize;
        const gradient = ctx.createRadialGradient(
          fly.x,
          fly.y,
          0,
          fly.x,
          fly.y,
          glowSize
        );
        gradient.addColorStop(0, `${color}`);
        gradient.addColorStop(0.3, `${color}${Math.floor(fly.opacity * 180).toString(16).padStart(2, '0')}`);
        gradient.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.arc(fly.x, fly.y, glowSize, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Draw core
        ctx.beginPath();
        ctx.arc(fly.x, fly.y, fly.size, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = fly.opacity;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [active, dimensions, color, maxGlowSize]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      width={dimensions.width}
      height={dimensions.height}
      className={cn(
        'fireflies absolute inset-0 pointer-events-none z-30',
        className
      )}
      aria-hidden="true"
    />
  );
}

/**
 * Simple CSS-based fireflies for when Canvas isn't needed
 * Less performant but simpler
 */
export function FirefliesCSS({
  count = 15,
  color = '#fde68a',
  active = true,
  className,
}: Omit<FirefliesProps, 'maxGlowSize'>) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  if (!active) return null;

  const shouldAnimate = !prefersReducedMotion;

  return (
    <div
      className={cn(
        'fireflies-css absolute inset-0 overflow-hidden pointer-events-none z-30',
        className
      )}
      aria-hidden="true"
    >
      {[...Array(count)].map((_, i) => {
        const size = 3 + Math.random() * 4;
        const left = Math.random() * 100;
        const top = Math.random() * 100;
        const delay = Math.random() * 5;
        const duration = 3 + Math.random() * 4;

        return (
          <div
            key={i}
            className="firefly absolute rounded-full"
            style={{
              width: `${size}px`,
              height: `${size}px`,
              left: `${left}%`,
              top: `${top}%`,
              backgroundColor: color,
              boxShadow: `0 0 ${size * 2}px ${size}px ${color}`,
              animation: shouldAnimate
                ? `firefly-glow ${duration}s ease-in-out infinite ${delay}s, firefly-float ${duration * 2}s ease-in-out infinite ${delay}s`
                : 'none',
              opacity: shouldAnimate ? 0 : 0.6,
            }}
          />
        );
      })}
    </div>
  );
}
