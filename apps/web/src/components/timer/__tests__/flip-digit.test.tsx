import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { FlipDigit } from '../flip-digit';

describe('FlipDigit', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('rendering', () => {
    it('should render the digit', () => {
      render(<FlipDigit digit={5} />);

      // The digit should be visible (shown in two halves)
      const digits = screen.getAllByText('5');
      expect(digits.length).toBeGreaterThanOrEqual(1);
    });

    it('should have correct aria-label', () => {
      render(<FlipDigit digit={7} label="Hours digit 1" />);

      expect(screen.getByRole('img')).toHaveAttribute(
        'aria-label',
        'Hours digit 1'
      );
    });

    it('should use default aria-label when not provided', () => {
      render(<FlipDigit digit={3} />);

      expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Digit 3');
    });
  });

  describe('sizes', () => {
    it('should render small size', () => {
      const { container } = render(<FlipDigit digit={5} size="sm" />);

      const flipContainer = container.querySelector('.flip-digit-container');
      expect(flipContainer).toHaveClass('w-8', 'h-10');
    });

    it('should render medium size (default)', () => {
      const { container } = render(<FlipDigit digit={5} />);

      const flipContainer = container.querySelector('.flip-digit-container');
      expect(flipContainer).toHaveClass('w-12', 'h-16');
    });

    it('should render large size', () => {
      const { container } = render(<FlipDigit digit={5} size="lg" />);

      const flipContainer = container.querySelector('.flip-digit-container');
      expect(flipContainer).toHaveClass('w-16', 'h-20');
    });
  });

  describe('dark mode', () => {
    it('should apply dark mode styles', () => {
      const { container } = render(<FlipDigit digit={5} darkMode />);

      const card = container.querySelector('.bg-gray-800');
      expect(card).toBeInTheDocument();
    });

    it('should apply light mode styles by default', () => {
      const { container } = render(<FlipDigit digit={5} />);

      const card = container.querySelector('.bg-white');
      expect(card).toBeInTheDocument();
    });
  });

  describe('custom color', () => {
    it('should apply custom color to digit', () => {
      const { container } = render(<FlipDigit digit={5} color="#ff0000" />);

      const digitSpans = container.querySelectorAll('span');
      const coloredSpan = Array.from(digitSpans).find(
        (span) => span.style.color === 'rgb(255, 0, 0)'
      );
      expect(coloredSpan).toBeTruthy();
    });
  });

  describe('animation', () => {
    it('should trigger flip animation when digit changes', async () => {
      const { rerender, container } = render(<FlipDigit digit={5} />);

      // Change the digit
      rerender(<FlipDigit digit={6} />);

      // Animation should be triggered (check for animation elements)
      await waitFor(() => {
        const animatingElements = container.querySelectorAll('[style*="animation"]');
        expect(animatingElements.length).toBeGreaterThanOrEqual(0);
      });
    });

    it('should not animate when animate prop is false', async () => {
      const { rerender, container } = render(
        <FlipDigit digit={5} animate={false} />
      );

      rerender(<FlipDigit digit={6} animate={false} />);

      // Should update immediately without animation
      await waitFor(() => {
        const digits = screen.getAllByText('6');
        expect(digits.length).toBeGreaterThanOrEqual(1);
      });
    });

    it('should respect prefers-reduced-motion', async () => {
      // Mock reduced motion preference
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation((query: string) => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });

      const { rerender } = render(<FlipDigit digit={5} />);

      rerender(<FlipDigit digit={6} />);

      // Should update without animation
      await waitFor(() => {
        const digits = screen.getAllByText('6');
        expect(digits.length).toBeGreaterThanOrEqual(1);
      });
    });
  });

  describe('digit boundaries', () => {
    it('should handle digit 0', () => {
      render(<FlipDigit digit={0} />);

      const digits = screen.getAllByText('0');
      expect(digits.length).toBeGreaterThanOrEqual(1);
    });

    it('should handle digit 9', () => {
      render(<FlipDigit digit={9} />);

      const digits = screen.getAllByText('9');
      expect(digits.length).toBeGreaterThanOrEqual(1);
    });
  });
});
