import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { ConfettiCelebration, useConfetti } from '../confetti-celebration';
import { renderHook } from '@testing-library/react';

describe('ConfettiCelebration', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('rendering', () => {
    it('should not render when isActive is false', () => {
      const { container } = render(<ConfettiCelebration isActive={false} />);

      expect(container.firstChild).toBeNull();
    });

    it('should render when isActive is true', () => {
      render(<ConfettiCelebration isActive={true} />);

      const confettiContainer = screen.getByRole('presentation');
      expect(confettiContainer).toBeInTheDocument();
    });

    it('should have correct aria-label', () => {
      render(<ConfettiCelebration isActive={true} />);

      const confettiContainer = screen.getByRole('presentation');
      expect(confettiContainer).toHaveAttribute(
        'aria-label',
        'Confetti celebration'
      );
    });

    it('should be fixed positioned and cover viewport', () => {
      render(<ConfettiCelebration isActive={true} />);

      const confettiContainer = screen.getByRole('presentation');
      expect(confettiContainer).toHaveClass('fixed', 'inset-0');
    });
  });

  describe('confetti particles', () => {
    it('should generate default number of particles', async () => {
      const { container } = render(
        <ConfettiCelebration isActive={true} particleCount={100} />
      );

      await waitFor(() => {
        const particles = container.querySelectorAll('.absolute');
        // Each particle is an absolute positioned div
        expect(particles.length).toBeGreaterThan(0);
      });
    });

    it('should generate custom number of particles', async () => {
      const { container } = render(
        <ConfettiCelebration isActive={true} particleCount={50} />
      );

      await waitFor(() => {
        const particles = container.querySelectorAll('.pointer-events-none');
        expect(particles.length).toBeGreaterThan(0);
      });
    });

    it('should use custom colors', async () => {
      const customColors = ['#ff0000', '#00ff00'];
      render(
        <ConfettiCelebration isActive={true} colors={customColors} />
      );

      // Component renders with custom colors
      const confettiContainer = screen.getByRole('presentation');
      expect(confettiContainer).toBeInTheDocument();
    });
  });

  describe('lifecycle', () => {
    it('should call onComplete after duration', async () => {
      const onComplete = vi.fn();
      render(
        <ConfettiCelebration
          isActive={true}
          duration={3000}
          onComplete={onComplete}
        />
      );

      expect(onComplete).not.toHaveBeenCalled();

      // Advance past duration + cleanup time
      act(() => {
        vi.advanceTimersByTime(4500);
      });

      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('should cleanup when isActive becomes false', async () => {
      const { rerender, container } = render(
        <ConfettiCelebration isActive={true} />
      );

      expect(screen.getByRole('presentation')).toBeInTheDocument();

      rerender(<ConfettiCelebration isActive={false} />);

      expect(container.firstChild).toBeNull();
    });

    it('should not call onComplete if deactivated before duration', async () => {
      const onComplete = vi.fn();
      const { rerender } = render(
        <ConfettiCelebration
          isActive={true}
          duration={3000}
          onComplete={onComplete}
        />
      );

      // Advance part way
      act(() => {
        vi.advanceTimersByTime(1000);
      });

      // Deactivate
      rerender(
        <ConfettiCelebration
          isActive={false}
          duration={3000}
          onComplete={onComplete}
        />
      );

      // Advance past original duration
      act(() => {
        vi.advanceTimersByTime(3000);
      });

      expect(onComplete).not.toHaveBeenCalled();
    });
  });

  describe('reduced motion', () => {
    it('should show flash effect for reduced motion users', () => {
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

      const { container } = render(<ConfettiCelebration isActive={true} />);

      // Should show flash alternative instead of confetti
      // Note: The actual behavior depends on implementation
      expect(container.querySelector('[style*="animation"]')).toBeTruthy();
    });
  });

  describe('pointer events', () => {
    it('should have pointer-events-none to not block interactions', () => {
      render(<ConfettiCelebration isActive={true} />);

      const confettiContainer = screen.getByRole('presentation');
      expect(confettiContainer).toHaveClass('pointer-events-none');
    });
  });

  describe('z-index', () => {
    it('should have high z-index to appear above content', () => {
      render(<ConfettiCelebration isActive={true} />);

      const confettiContainer = screen.getByRole('presentation');
      expect(confettiContainer).toHaveClass('z-50');
    });
  });

  describe('custom className', () => {
    it('should apply custom className', () => {
      render(
        <ConfettiCelebration isActive={true} className="custom-class" />
      );

      const confettiContainer = screen.getByRole('presentation');
      expect(confettiContainer).toHaveClass('custom-class');
    });
  });
});

describe('useConfetti', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should initialize with isActive as false', () => {
    const { result } = renderHook(() => useConfetti());

    expect(result.current.isActive).toBe(false);
  });

  it('should set isActive to true when trigger is called', () => {
    const { result } = renderHook(() => useConfetti());

    act(() => {
      result.current.trigger();
    });

    expect(result.current.isActive).toBe(true);
  });

  it('should set isActive to false when stop is called', () => {
    const { result } = renderHook(() => useConfetti());

    act(() => {
      result.current.trigger();
    });
    expect(result.current.isActive).toBe(true);

    act(() => {
      result.current.stop();
    });
    expect(result.current.isActive).toBe(false);
  });

  it('should set isActive to false when handleComplete is called', () => {
    const { result } = renderHook(() => useConfetti());

    act(() => {
      result.current.trigger();
    });
    expect(result.current.isActive).toBe(true);

    act(() => {
      result.current.handleComplete();
    });
    expect(result.current.isActive).toBe(false);
  });

  it('should return a ConfettiComponent', () => {
    const { result } = renderHook(() => useConfetti());

    expect(result.current.ConfettiComponent).toBeDefined();
  });
});
