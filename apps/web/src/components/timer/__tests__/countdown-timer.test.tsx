import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { CountdownTimer } from '../countdown-timer';

describe('CountdownTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('rendering', () => {
    it('should render countdown timer', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
        />
      );

      expect(screen.getByRole('region')).toBeInTheDocument();
      expect(screen.getByRole('timer')).toBeInTheDocument();
    });

    it('should display title when provided', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
          title="My Countdown"
        />
      );

      expect(screen.getByText('My Countdown')).toBeInTheDocument();
    });

    it('should show T- prefix for future dates', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
          showPrefix
        />
      );

      expect(screen.getByText('T-')).toBeInTheDocument();
    });

    it('should show T+ prefix for past dates', () => {
      const now = new Date('2024-01-03T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
          showPrefix
        />
      );

      expect(screen.getByText('T+')).toBeInTheDocument();
    });
  });

  describe('state badges', () => {
    it('should show "On Track" badge when healthy', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-03T00:00:00Z')} // 2 days away
          createdAt={new Date('2024-01-01T00:00:00Z')}
        />
      );

      expect(screen.getByText('On Track')).toBeInTheDocument();
    });

    it('should show "Less than 24h" badge when warning', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-01T12:00:00Z')} // 12 hours away
          createdAt={new Date('2024-01-01T00:00:00Z')}
        />
      );

      expect(screen.getByText('Less than 24h')).toBeInTheDocument();
    });

    it('should show "Overdue" badge when expired', () => {
      const now = new Date('2024-01-02T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-01T00:00:00Z')} // In the past
          createdAt={new Date('2023-12-31T00:00:00Z')}
        />
      );

      expect(screen.getByText('Overdue')).toBeInTheDocument();
    });
  });

  describe('progress bar', () => {
    it('should show progress bar when showProgress is true', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
          showProgress
        />
      );

      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('should hide progress bar when showProgress is false', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
          showProgress={false}
        />
      );

      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });
  });

  describe('callbacks', () => {
    it('should call onZero when countdown reaches zero', async () => {
      const now = new Date('2024-01-01T23:59:59Z');
      vi.setSystemTime(now);

      const onZero = vi.fn();

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')} // 1 second away
          createdAt={new Date('2024-01-01T00:00:00Z')}
          onZero={onZero}
        />
      );

      expect(onZero).not.toHaveBeenCalled();

      // Advance past zero
      act(() => {
        vi.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect(onZero).toHaveBeenCalledTimes(1);
      });
    });

    it('should call onCelebrate when countdown reaches zero', async () => {
      const now = new Date('2024-01-01T23:59:59Z');
      vi.setSystemTime(now);

      const onCelebrate = vi.fn();

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
          onCelebrate={onCelebrate}
        />
      );

      // Advance past zero
      act(() => {
        vi.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect(onCelebrate).toHaveBeenCalledTimes(1);
      });
    });

    it('should only call onCelebrate once', async () => {
      const now = new Date('2024-01-01T23:59:59Z');
      vi.setSystemTime(now);

      const onCelebrate = vi.fn();

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
          onCelebrate={onCelebrate}
        />
      );

      // Advance multiple times past zero
      act(() => {
        vi.advanceTimersByTime(5000);
      });

      expect(onCelebrate).toHaveBeenCalledTimes(1);
    });
  });

  describe('isActive prop', () => {
    it('should not update when isActive is false', async () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      const onZero = vi.fn();

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-01T00:00:05Z')} // 5 seconds away
          createdAt={new Date('2024-01-01T00:00:00Z')}
          onZero={onZero}
          isActive={false}
        />
      );

      // Advance past zero
      act(() => {
        vi.advanceTimersByTime(10000);
      });

      // onZero should not be called because timer is inactive
      expect(onZero).not.toHaveBeenCalled();
    });
  });

  describe('sizes', () => {
    it('should render with small size', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
          size="sm"
        />
      );

      expect(screen.getByRole('timer')).toBeInTheDocument();
    });

    it('should render with large size', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
          size="lg"
        />
      );

      expect(screen.getByRole('timer')).toBeInTheDocument();
    });
  });

  describe('dark mode', () => {
    it('should apply dark mode styles', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      const { container } = render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
          darkMode
        />
      );

      expect(container.querySelector('.bg-gray-900')).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('should have aria-live region for screen readers', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
        />
      );

      const liveRegion = document.querySelector('[aria-live="polite"]');
      expect(liveRegion).toBeInTheDocument();
    });

    it('should have descriptive aria-label on timer', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-02T00:00:00Z')}
          createdAt={new Date('2024-01-01T00:00:00Z')}
        />
      );

      const timer = screen.getByRole('timer');
      expect(timer).toHaveAttribute('aria-label');
    });
  });

  describe('custom color', () => {
    it('should apply custom border color when healthy', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      render(
        <CountdownTimer
          targetDate={new Date('2024-01-03T00:00:00Z')} // 2 days, healthy state
          createdAt={new Date('2024-01-01T00:00:00Z')}
          color="#6366f1"
        />
      );

      const region = screen.getByRole('region');
      expect(region).toHaveStyle({ borderColor: '#6366f1' });
    });
  });
});
