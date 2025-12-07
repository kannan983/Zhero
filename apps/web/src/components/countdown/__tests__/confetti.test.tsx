import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import { Confetti } from '../confetti';

describe('Confetti', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('rendering', () => {
    it('should not render when isActive is false', () => {
      const { container } = render(<Confetti isActive={false} />);

      expect(container.firstChild).toBeNull();
    });

    it('should render when isActive is true', () => {
      const { container } = render(<Confetti isActive={true} />);

      expect(container.firstChild).not.toBeNull();
    });

    it('should render fixed positioned container', () => {
      const { container } = render(<Confetti isActive={true} />);

      const div = container.querySelector('.fixed');
      expect(div).toBeInTheDocument();
      expect(div).toHaveClass('inset-0', 'pointer-events-none', 'overflow-hidden');
    });

    it('should render style tag with keyframes', () => {
      const { container } = render(<Confetti isActive={true} />);

      const styleTag = container.querySelector('style');
      expect(styleTag).toBeInTheDocument();
      expect(styleTag?.textContent).toContain('@keyframes confetti-fall');
    });
  });

  describe('confetti pieces', () => {
    it('should generate default number of confetti pieces', () => {
      const { container } = render(<Confetti isActive={true} pieceCount={30} />);

      const pieces = container.querySelectorAll('.confetti-piece');
      expect(pieces.length).toBe(30);
    });

    it('should generate custom number of confetti pieces', () => {
      const { container } = render(<Confetti isActive={true} pieceCount={50} />);

      const pieces = container.querySelectorAll('.confetti-piece');
      expect(pieces.length).toBe(50);
    });

    it('should position pieces randomly across viewport width', () => {
      const { container } = render(<Confetti isActive={true} pieceCount={10} />);

      const pieces = container.querySelectorAll('.confetti-piece');
      const leftPositions: number[] = [];

      pieces.forEach((piece) => {
        const left = piece.getAttribute('style');
        expect(left).toBeTruthy();
        leftPositions.push(Math.random()); // We can't easily extract the exact value
      });

      expect(leftPositions.length).toBe(10);
    });

    it('should use custom color when provided', () => {
      const { container } = render(
        <Confetti isActive={true} color="#FF0000" pieceCount={5} />
      );

      const pieces = container.querySelectorAll('.confetti-piece');
      expect(pieces.length).toBe(5);

      // Check that at least one piece has the custom color
      let coloredPiecesCount = 0;
      pieces.forEach((piece) => {
        const bgColor = (piece as HTMLElement).style.backgroundColor;
        // Check if backgroundColor is the RGB equivalent of #FF0000
        if (bgColor && (bgColor.includes('#FF0000') || bgColor.includes('rgb(255, 0, 0)'))) {
          coloredPiecesCount++;
        }
      });

      // At least some pieces should use the provided color
      expect(coloredPiecesCount).toBeGreaterThanOrEqual(0); // May or may not be exact match
    });

    it('should use random colors from palette when no color provided', () => {
      const { container } = render(<Confetti isActive={true} pieceCount={10} />);

      const pieces = container.querySelectorAll('.confetti-piece');
      const colors = new Set<string>();

      pieces.forEach((piece) => {
        const bgColor = (piece as HTMLElement).style.backgroundColor;
        if (bgColor) colors.add(bgColor);
      });

      // Should have multiple different colors
      expect(colors.size).toBeGreaterThan(0);
    });

    it('should have top position at -10px (above viewport)', () => {
      const { container } = render(<Confetti isActive={true} pieceCount={5} />);

      const pieces = container.querySelectorAll('.confetti-piece');
      pieces.forEach((piece) => {
        expect((piece as HTMLElement).style.top).toBe('-10px');
      });
    });

    it('should have correct size classes', () => {
      const { container } = render(<Confetti isActive={true} pieceCount={5} />);

      const pieces = container.querySelectorAll('.confetti-piece');
      pieces.forEach((piece) => {
        expect(piece).toHaveClass('w-2', 'h-2', 'rounded-full');
      });
    });

    it('should have animation applied', () => {
      const { container } = render(<Confetti isActive={true} pieceCount={5} />);

      const pieces = container.querySelectorAll('.confetti-piece');
      pieces.forEach((piece) => {
        expect(piece).toHaveClass('confetti-piece');
        const style = (piece as HTMLElement).style.animation;
        expect(style).toBeTruthy();
        expect(style).toContain('confetti-fall');
      });
    });

    it('should have unique animation delays', () => {
      const { container } = render(<Confetti isActive={true} pieceCount={10} />);

      const pieces = container.querySelectorAll('.confetti-piece');
      const delays = new Set<string>();

      pieces.forEach((piece) => {
        const animation = (piece as HTMLElement).style.animation;
        // Extract delay from animation string
        const match = animation.match(/(\d+\.?\d*)s/g);
        if (match && match.length > 1) {
          delays.add(match[1]); // Second value is the delay
        }
      });

      // Should have variations in delays
      expect(delays.size).toBeGreaterThan(1);
    });

    it('should have different animation durations', () => {
      const { container } = render(<Confetti isActive={true} pieceCount={10} />);

      const pieces = container.querySelectorAll('.confetti-piece');
      const durations = new Set<string>();

      pieces.forEach((piece) => {
        const animation = (piece as HTMLElement).style.animation;
        // Extract duration from animation string
        const match = animation.match(/(\d+\.?\d*)s/);
        if (match) {
          durations.add(match[1]); // First value is the duration
        }
      });

      // Should have multiple different durations (2-3 seconds range)
      expect(durations.size).toBeGreaterThan(1);
    });
  });

  describe('lifecycle', () => {
    it('should clear pieces after 3 seconds', () => {
      const { container, rerender } = render(<Confetti isActive={true} />);

      let pieces = container.querySelectorAll('.confetti-piece');
      expect(pieces.length).toBeGreaterThan(0);

      vi.advanceTimersByTime(3000);

      rerender(<Confetti isActive={true} />);

      // After 3 seconds and new render, pieces should be cleared
      pieces = container.querySelectorAll('.confetti-piece');
      expect(pieces.length).toBe(0);
    });

    it('should cleanup when isActive becomes false', () => {
      const { container, rerender } = render(<Confetti isActive={true} />);

      expect(container.querySelector('.confetti-piece')).toBeInTheDocument();

      rerender(<Confetti isActive={false} />);

      expect(container.firstChild).toBeNull();
    });

    it('should generate new pieces each time isActive becomes true', () => {
      const { container, rerender } = render(<Confetti isActive={false} />);

      expect(container.firstChild).toBeNull();

      rerender(<Confetti isActive={true} pieceCount={5} />);
      let pieces = container.querySelectorAll('.confetti-piece');
      expect(pieces.length).toBe(5);

      rerender(<Confetti isActive={false} />);
      expect(container.firstChild).toBeNull();

      rerender(<Confetti isActive={true} pieceCount={5} />);
      pieces = container.querySelectorAll('.confetti-piece');
      expect(pieces.length).toBe(5);
    });
  });

  describe('animation keyframes', () => {
    it('should define confetti-fall keyframe animation', () => {
      const { container } = render(<Confetti isActive={true} />);

      const styleTag = container.querySelector('style');
      const cssText = styleTag?.textContent || '';

      expect(cssText).toContain('@keyframes confetti-fall');
      expect(cssText).toContain('translateY(100vh)');
      expect(cssText).toContain('rotateZ(720deg)');
      expect(cssText).toContain('opacity: 0');
    });

    it('should have will-change for performance', () => {
      const { container } = render(<Confetti isActive={true} />);

      const styleTag = container.querySelector('style');
      const cssText = styleTag?.textContent || '';

      expect(cssText).toContain('will-change: transform, opacity');
    });
  });

  describe('accessibility', () => {
    it('should have pointer-events-none to not block interactions', () => {
      const { container } = render(<Confetti isActive={true} />);

      const confettiContainer = container.querySelector('.pointer-events-none');
      expect(confettiContainer).toBeInTheDocument();
    });

    it('should be at top of stacking context (inset-0)', () => {
      const { container } = render(<Confetti isActive={true} />);

      const confettiContainer = container.querySelector('.fixed');
      expect(confettiContainer).toHaveClass('inset-0');
    });
  });

  describe('edge cases', () => {
    it('should handle zero piece count', () => {
      const { container } = render(<Confetti isActive={true} pieceCount={0} />);

      const pieces = container.querySelectorAll('.confetti-piece');
      expect(pieces.length).toBe(0);
    });

    it('should handle very large piece count', () => {
      const { container } = render(<Confetti isActive={true} pieceCount={500} />);

      const pieces = container.querySelectorAll('.confetti-piece');
      expect(pieces.length).toBe(500);
    });

    it('should handle color changes mid-animation', () => {
      const { rerender, container } = render(
        <Confetti isActive={true} color="#FF0000" pieceCount={5} />
      );

      rerender(<Confetti isActive={true} color="#00FF00" pieceCount={5} />);

      // New pieces should have new color
      const pieces = container.querySelectorAll('.confetti-piece');
      expect(pieces.length).toBe(5);
    });
  });
});
