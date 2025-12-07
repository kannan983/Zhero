'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import type { ParticleConfig } from '@/lib/garden';

export interface ParticlesProps {
  /** Particle configuration */
  config: ParticleConfig;
  /** Whether particles are active */
  active?: boolean;
  /** Use Canvas for better performance */
  useCanvas?: boolean;
  /** Additional CSS classes */
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
  swayPhase: number;
  swayAmplitude: number;
}

/**
 * Particle system component for various effects
 * Supports petals, leaves, sparkles, and more
 */
export function Particles({
  config,
  active = true,
  useCanvas = true,
  className,
}: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>();
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Initialize particles
  const initParticles = useCallback(
    (width: number, height: number) => {
      const particles: Particle[] = [];
      for (let i = 0; i < config.count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height - height,
          size:
            config.size.min +
            Math.random() * (config.size.max - config.size.min),
          speed: config.speed * (0.5 + Math.random() * 0.5),
          opacity: config.opacity * (0.7 + Math.random() * 0.3),
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 4,
          swayPhase: Math.random() * Math.PI * 2,
          swayAmplitude: 20 + Math.random() * 40,
        });
      }
      particlesRef.current = particles;
    },
    [config]
  );

  // Handle resize
  useEffect(() => {
    const updateDimensions = () => {
      if (canvasRef.current?.parentElement) {
        const { clientWidth, clientHeight } = canvasRef.current.parentElement;
        setDimensions({ width: clientWidth, height: clientHeight });
        initParticles(clientWidth, clientHeight);
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [initParticles]);

  // Animation loop
  useEffect(() => {
    if (!active || !useCanvas || !canvasRef.current || config.type === 'none')
      return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      particlesRef.current.forEach((particle) => {
        // Update position
        particle.y += particle.speed;
        particle.x += Math.sin(particle.swayPhase) * 0.5;
        particle.swayPhase += 0.02;
        particle.rotation += particle.rotationSpeed;

        // Reset at bottom
        if (particle.y > dimensions.height + 20) {
          particle.y = -20;
          particle.x = Math.random() * dimensions.width;
        }

        // Draw particle
        ctx.save();
        ctx.translate(particle.x, particle.y);
        ctx.rotate((particle.rotation * Math.PI) / 180);
        ctx.globalAlpha = particle.opacity;

        drawParticle(ctx, config.type, particle.size);

        ctx.restore();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [active, useCanvas, dimensions, config]);

  if (!active || config.type === 'none') return null;

  if (useCanvas) {
    return (
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className={cn(
          'particles absolute inset-0 pointer-events-none z-20',
          className
        )}
        aria-hidden="true"
      />
    );
  }

  // CSS fallback
  return <ParticlesCSS config={config} className={className} />;
}

/**
 * Draw particle shape on canvas
 */
function drawParticle(
  ctx: CanvasRenderingContext2D,
  type: ParticleConfig['type'],
  size: number
) {
  switch (type) {
    case 'petals':
      // Cherry blossom petal
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.6, size, 0, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'leaves':
      // Maple leaf (simplified)
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size * 0.3, -size * 0.3);
      ctx.lineTo(size, -size * 0.3);
      ctx.lineTo(size * 0.4, size * 0.2);
      ctx.lineTo(size * 0.6, size);
      ctx.lineTo(0, size * 0.5);
      ctx.lineTo(-size * 0.6, size);
      ctx.lineTo(-size * 0.4, size * 0.2);
      ctx.lineTo(-size, -size * 0.3);
      ctx.lineTo(-size * 0.3, -size * 0.3);
      ctx.closePath();
      ctx.fill();
      break;

    case 'snow':
      // Snowflake
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.arc(0, 0, size, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'rain':
      // Raindrop
      ctx.fillStyle = 'rgba(147, 197, 253, 0.6)';
      ctx.fillRect(-1, -size * 2, 2, size * 4);
      break;

    case 'sparkle':
      // Sparkle/star
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(
          Math.cos(angle) * size,
          Math.sin(angle) * size
        );
        ctx.lineTo(
          Math.cos(angle + Math.PI / 4) * (size * 0.3),
          Math.sin(angle + Math.PI / 4) * (size * 0.3)
        );
      }
      ctx.closePath();
      ctx.fill();
      break;

    default:
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.arc(0, 0, size, 0, Math.PI * 2);
      ctx.fill();
  }
}

/**
 * CSS-based particles fallback
 */
function ParticlesCSS({
  config,
  className,
}: {
  config: ParticleConfig;
  className?: string;
}) {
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

  const shouldAnimate = !prefersReducedMotion;

  const getParticleStyles = (i: number) => {
    const size =
      config.size.min + Math.random() * (config.size.max - config.size.min);
    const delay = Math.random() * 5;
    const duration = 5 / config.speed + Math.random() * 3;

    let backgroundColor = 'white';
    let borderRadius = '50%';

    switch (config.type) {
      case 'petals':
        backgroundColor = '#f9a8d4';
        borderRadius = '50% 0 50% 50%';
        break;
      case 'leaves':
        backgroundColor = '#f97316';
        borderRadius = '0';
        break;
      case 'snow':
        backgroundColor = 'white';
        break;
      case 'rain':
        backgroundColor = 'rgba(147, 197, 253, 0.6)';
        borderRadius = '0';
        break;
      case 'sparkle':
        backgroundColor = '#fef3c7';
        break;
    }

    return {
      width: config.type === 'rain' ? '2px' : `${size}px`,
      height: config.type === 'rain' ? `${size * 3}px` : `${size}px`,
      left: `${Math.random() * 100}%`,
      top: '-20px',
      backgroundColor,
      borderRadius,
      opacity: config.opacity,
      animation: shouldAnimate
        ? `particle-fall ${duration}s linear infinite ${delay}s`
        : 'none',
    };
  };

  if (config.type === 'none') return null;

  return (
    <div
      className={cn(
        'particles-css absolute inset-0 overflow-hidden pointer-events-none z-20',
        className
      )}
      aria-hidden="true"
    >
      {[...Array(config.count)].map((_, i) => (
        <div
          key={i}
          className="particle absolute"
          style={getParticleStyles(i)}
        />
      ))}
    </div>
  );
}

/**
 * Sparkle burst effect for celebrations
 */
export function SparkleBurst({
  x,
  y,
  color = '#fbbf24',
  count = 12,
  onComplete,
}: {
  x: number;
  y: number;
  color?: string;
  count?: number;
  onComplete?: () => void;
}) {
  const [active, setActive] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setActive(false);
      onComplete?.();
    }, 1000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!active) return null;

  return (
    <div
      className="sparkle-burst absolute pointer-events-none z-50"
      style={{ left: x, top: y }}
    >
      {[...Array(count)].map((_, i) => {
        const angle = (i / count) * 360;
        return (
          <div
            key={i}
            className="sparkle absolute w-2 h-2 rounded-full"
            style={{
              backgroundColor: color,
              boxShadow: `0 0 6px 2px ${color}`,
              animation: `sparkle-burst 0.8s ease-out forwards`,
              transform: `rotate(${angle}deg) translateX(0)`,
              '--burst-distance': `${30 + Math.random() * 30}px`,
            } as React.CSSProperties}
          />
        );
      })}
    </div>
  );
}
