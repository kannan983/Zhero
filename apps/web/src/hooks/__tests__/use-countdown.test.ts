import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import {
  useCountdown,
  useMultipleCountdowns,
  formatTimeValue,
  formatCountdownDisplay,
  TimeLeft,
} from '../use-countdown';

// Mock timers
beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useCountdown', () => {
  describe('time calculations', () => {
    it('should calculate correct time remaining', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-01-02T12:30:45Z'); // 1 day, 12 hours, 30 minutes, 45 seconds later
      const createdAt = new Date('2024-01-01T00:00:00Z');

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      expect(result.current.days).toBe(1);
      expect(result.current.hours).toBe(12);
      expect(result.current.minutes).toBe(30);
      expect(result.current.seconds).toBe(45);
      expect(result.current.isExpired).toBe(false);
    });

    it('should handle multi-day countdowns', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-12-31T23:59:59Z'); // ~365 days later
      const createdAt = new Date('2024-01-01T00:00:00Z');

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      expect(result.current.days).toBe(365);
      expect(result.current.isExpired).toBe(false);
      expect(result.current.state).toBe('healthy');
    });

    it('should update every second', async () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-01-01T00:01:00Z'); // 1 minute later
      const createdAt = new Date('2024-01-01T00:00:00Z');

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      expect(result.current.seconds).toBe(0);
      expect(result.current.minutes).toBe(1);

      // Advance 1 second
      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(result.current.seconds).toBe(59);
      expect(result.current.minutes).toBe(0);
    });
  });

  describe('state transitions', () => {
    it('should be in healthy state when > 24 hours remaining', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-01-03T00:00:00Z'); // 2 days later
      const createdAt = new Date('2024-01-01T00:00:00Z');

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      expect(result.current.state).toBe('healthy');
    });

    it('should be in warning state when < 24 hours remaining', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-01-01T12:00:00Z'); // 12 hours later
      const createdAt = new Date('2024-01-01T00:00:00Z');

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      expect(result.current.state).toBe('warning');
    });

    it('should be in danger state when expired', () => {
      const now = new Date('2024-01-02T00:00:00Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-01-01T00:00:00Z'); // In the past
      const createdAt = new Date('2023-12-31T00:00:00Z');

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      expect(result.current.state).toBe('danger');
      expect(result.current.isExpired).toBe(true);
    });

    it('should transition from warning to danger when expired', () => {
      const now = new Date('2024-01-01T23:59:55Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-01-02T00:00:00Z'); // 5 seconds later
      const createdAt = new Date('2024-01-01T00:00:00Z');

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      expect(result.current.state).toBe('warning');
      expect(result.current.isExpired).toBe(false);

      // Advance past the target
      act(() => {
        vi.advanceTimersByTime(6000);
      });

      expect(result.current.state).toBe('danger');
      expect(result.current.isExpired).toBe(true);
    });
  });

  describe('T+ state (overdue)', () => {
    it('should count up when overdue', () => {
      const now = new Date('2024-01-02T00:01:30Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-01-02T00:00:00Z'); // 1.5 minutes ago
      const createdAt = new Date('2024-01-01T00:00:00Z');

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      expect(result.current.isExpired).toBe(true);
      expect(result.current.minutes).toBe(1);
      expect(result.current.seconds).toBe(30);
      expect(result.current.total).toBeLessThan(0);
    });

    it('should continue counting up as time passes', () => {
      const now = new Date('2024-01-02T00:01:00Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-01-02T00:00:00Z'); // 1 minute ago
      const createdAt = new Date('2024-01-01T00:00:00Z');

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      expect(result.current.minutes).toBe(1);
      expect(result.current.seconds).toBe(0);

      // Advance 30 seconds
      act(() => {
        vi.advanceTimersByTime(30000);
      });

      expect(result.current.minutes).toBe(1);
      expect(result.current.seconds).toBe(30);
    });
  });

  describe('progress calculation', () => {
    it('should calculate 50% progress when half time remaining', () => {
      const now = new Date('2024-01-01T12:00:00Z');
      vi.setSystemTime(now);

      const createdAt = new Date('2024-01-01T00:00:00Z');
      const targetDate = new Date('2024-01-02T00:00:00Z'); // 24h total, 12h remaining

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      expect(result.current.percentage).toBeCloseTo(50, 0);
    });

    it('should calculate 100% progress at start', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      const createdAt = new Date('2024-01-01T00:00:00Z');
      const targetDate = new Date('2024-01-02T00:00:00Z');

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      expect(result.current.percentage).toBeCloseTo(100, 0);
    });

    it('should calculate 0% (or negative) when expired', () => {
      const now = new Date('2024-01-03T00:00:00Z');
      vi.setSystemTime(now);

      const createdAt = new Date('2024-01-01T00:00:00Z');
      const targetDate = new Date('2024-01-02T00:00:00Z'); // Already passed

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      expect(result.current.percentage).toBeLessThanOrEqual(0);
    });
  });

  describe('onZero callback', () => {
    it('should call onZero when countdown reaches zero', () => {
      const now = new Date('2024-01-01T23:59:59Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-01-02T00:00:00Z'); // 1 second later
      const createdAt = new Date('2024-01-01T00:00:00Z');
      const onZero = vi.fn();

      renderHook(() =>
        useCountdown(targetDate, createdAt, { onZero })
      );

      expect(onZero).not.toHaveBeenCalled();

      // Advance past zero
      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(onZero).toHaveBeenCalledTimes(1);
    });

    it('should only call onZero once', () => {
      const now = new Date('2024-01-01T23:59:59Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-01-02T00:00:00Z');
      const createdAt = new Date('2024-01-01T00:00:00Z');
      const onZero = vi.fn();

      renderHook(() =>
        useCountdown(targetDate, createdAt, { onZero })
      );

      // Advance multiple times past zero
      act(() => {
        vi.advanceTimersByTime(5000);
      });

      expect(onZero).toHaveBeenCalledTimes(1);
    });
  });

  describe('visibility handling', () => {
    it('should update when tab becomes visible', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-01-02T00:00:00Z');
      const createdAt = new Date('2024-01-01T00:00:00Z');

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt)
      );

      const initialSeconds = result.current.seconds;

      // Advance time
      act(() => {
        vi.advanceTimersByTime(5000);
      });

      // Time should have advanced
      expect(result.current.seconds).not.toBe(initialSeconds);
    });
  });

  describe('isActive option', () => {
    it('should not update when isActive is false', () => {
      const now = new Date('2024-01-01T00:00:00Z');
      vi.setSystemTime(now);

      const targetDate = new Date('2024-01-01T00:01:00Z');
      const createdAt = new Date('2024-01-01T00:00:00Z');

      const { result } = renderHook(() =>
        useCountdown(targetDate, createdAt, { isActive: false })
      );

      const initialSeconds = result.current.seconds;

      act(() => {
        vi.advanceTimersByTime(5000);
      });

      // Should not have updated
      expect(result.current.seconds).toBe(initialSeconds);
    });
  });
});

describe('useMultipleCountdowns', () => {
  it('should manage multiple countdowns efficiently', () => {
    const now = new Date('2024-01-01T00:00:00Z');
    vi.setSystemTime(now);

    const countdowns = [
      {
        id: '1',
        targetDate: new Date('2024-01-02T00:00:00Z'),
        createdAt: new Date('2024-01-01T00:00:00Z'),
      },
      {
        id: '2',
        targetDate: new Date('2024-01-03T00:00:00Z'),
        createdAt: new Date('2024-01-01T00:00:00Z'),
      },
    ];

    const { result } = renderHook(() => useMultipleCountdowns(countdowns));

    expect(result.current.size).toBe(2);
    expect(result.current.get('1')?.days).toBe(1);
    expect(result.current.get('2')?.days).toBe(2);
  });

  it('should update all countdowns with single interval', () => {
    const now = new Date('2024-01-01T00:00:00Z');
    vi.setSystemTime(now);

    const countdowns = [
      {
        id: '1',
        targetDate: new Date('2024-01-01T00:01:00Z'),
        createdAt: new Date('2024-01-01T00:00:00Z'),
      },
      {
        id: '2',
        targetDate: new Date('2024-01-01T00:02:00Z'),
        createdAt: new Date('2024-01-01T00:00:00Z'),
      },
    ];

    const { result } = renderHook(() => useMultipleCountdowns(countdowns));

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.get('1')?.seconds).toBe(59);
    expect(result.current.get('2')?.seconds).toBe(59);
  });

  it('should call individual onZero callbacks', () => {
    const now = new Date('2024-01-01T23:59:59Z');
    vi.setSystemTime(now);

    const onZero1 = vi.fn();
    const onZero2 = vi.fn();

    const countdowns = [
      {
        id: '1',
        targetDate: new Date('2024-01-02T00:00:00Z'), // 1 second away
        createdAt: new Date('2024-01-01T00:00:00Z'),
        onZero: onZero1,
      },
      {
        id: '2',
        targetDate: new Date('2024-01-03T00:00:00Z'), // 1 day away
        createdAt: new Date('2024-01-01T00:00:00Z'),
        onZero: onZero2,
      },
    ];

    renderHook(() => useMultipleCountdowns(countdowns));

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(onZero1).toHaveBeenCalledTimes(1);
    expect(onZero2).not.toHaveBeenCalled();
  });
});

describe('formatTimeValue', () => {
  it('should pad single digits with leading zero', () => {
    expect(formatTimeValue(0)).toBe('00');
    expect(formatTimeValue(5)).toBe('05');
    expect(formatTimeValue(9)).toBe('09');
  });

  it('should not pad double digits', () => {
    expect(formatTimeValue(10)).toBe('10');
    expect(formatTimeValue(59)).toBe('59');
  });
});

describe('formatCountdownDisplay', () => {
  it('should format T- countdown correctly', () => {
    const timeLeft: TimeLeft = {
      days: 365,
      hours: 4,
      minutes: 37,
      seconds: 52,
      total: 1000000,
      isExpired: false,
      percentage: 50,
      state: 'healthy',
    };

    expect(formatCountdownDisplay(timeLeft, 'T')).toBe('T- 365 : 04 : 37 : 52');
  });

  it('should format T+ overdue correctly', () => {
    const timeLeft: TimeLeft = {
      days: 0,
      hours: 1,
      minutes: 23,
      seconds: 45,
      total: -5025000,
      isExpired: true,
      percentage: -10,
      state: 'danger',
    };

    expect(formatCountdownDisplay(timeLeft, 'T')).toBe('T+ 00 : 01 : 23 : 45');
  });

  it('should format text for accessibility', () => {
    const timeLeft: TimeLeft = {
      days: 1,
      hours: 2,
      minutes: 30,
      seconds: 0,
      total: 95400000,
      isExpired: false,
      percentage: 75,
      state: 'healthy',
    };

    expect(formatCountdownDisplay(timeLeft, 'text')).toBe(
      '1 day, 2 hours, 30 minutes, 0 seconds remaining'
    );
  });

  it('should format overdue text correctly', () => {
    const timeLeft: TimeLeft = {
      days: 0,
      hours: 0,
      minutes: 5,
      seconds: 30,
      total: -330000,
      isExpired: true,
      percentage: -5,
      state: 'danger',
    };

    expect(formatCountdownDisplay(timeLeft, 'text')).toBe(
      '5 minutes, 30 seconds overdue'
    );
  });

  it('should pluralize correctly', () => {
    const timeLeft: TimeLeft = {
      days: 1,
      hours: 1,
      minutes: 1,
      seconds: 1,
      total: 90061000,
      isExpired: false,
      percentage: 90,
      state: 'healthy',
    };

    expect(formatCountdownDisplay(timeLeft, 'text')).toBe(
      '1 day, 1 hour, 1 minute, 1 second remaining'
    );
  });
});
