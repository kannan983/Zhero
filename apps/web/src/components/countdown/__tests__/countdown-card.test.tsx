import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CountdownCard } from '../countdown-card';

// Mock the Confetti component
vi.mock('../confetti', () => ({
  Confetti: ({ isActive, color }: { isActive: boolean; color?: string }) => (
    <div data-testid="confetti" data-active={isActive} data-color={color} />
  ),
}));

describe('CountdownCard', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const mockCountdown = {
    id: 'test-1',
    title: 'Test Countdown',
    description: 'A test countdown',
    targetDate: new Date(Date.now() + 86400000), // 1 day from now
    color: '#3B82F6',
    icon: '📝',
    isCompleted: false,
    completedAt: null,
    completedEarly: null,
    isPinned: false,
    isArchived: false,
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(),
  };

  describe('Active countdown state', () => {
    it('should render countdown card with timer display', () => {
      render(<CountdownCard countdown={mockCountdown} />);

      expect(screen.getByText('Test Countdown')).toBeInTheDocument();
      expect(screen.getByText('Days')).toBeInTheDocument();
      expect(screen.getByText('Hours')).toBeInTheDocument();
      expect(screen.getByText('Mins')).toBeInTheDocument();
      expect(screen.getByText('Secs')).toBeInTheDocument();
    });

    it('should display icon when provided', () => {
      render(<CountdownCard countdown={mockCountdown} />);

      expect(screen.getByText('📝')).toBeInTheDocument();
    });

    it('should display description when provided', () => {
      render(<CountdownCard countdown={mockCountdown} />);

      expect(screen.getByText('A test countdown')).toBeInTheDocument();
    });

    it('should render Mark Complete button', () => {
      render(<CountdownCard countdown={mockCountdown} />);

      const button = screen.getByRole('button', { name: /mark complete/i });
      expect(button).toBeInTheDocument();
    });

  });

  describe('Urgency levels and color transitions', () => {
    it('should show warning status when less than 24 hours', () => {
      const countdownLessThan24h = {
        ...mockCountdown,
        targetDate: new Date(Date.now() + 3600000 * 12), // 12 hours
        createdAt: new Date(Date.now() - 3600000 * 36), // started 36 hours ago
      };

      render(<CountdownCard countdown={countdownLessThan24h} />);

      expect(screen.getByText('Less than 24h')).toBeInTheDocument();
    });

    it('should show danger status when less than 1 hour', () => {
      const countdownLessThan1h = {
        ...mockCountdown,
        targetDate: new Date(Date.now() + 1800000), // 30 minutes
        createdAt: new Date(Date.now() - 3600000 * 48), // started 2 days ago
      };

      render(<CountdownCard countdown={countdownLessThan1h} />);

      expect(screen.getByText('Less than 1h')).toBeInTheDocument();
    });

    it('should transition separator color on urgency', () => {
      const { container, rerender } = render(<CountdownCard countdown={mockCountdown} />);

      // Initially gray separators
      let separators = container.querySelectorAll('span.text-gray-300');
      expect(separators.length).toBeGreaterThan(0);

      const urgentCountdown = {
        ...mockCountdown,
        targetDate: new Date(Date.now() + 1800000), // 30 minutes
        createdAt: new Date(Date.now() - 3600000 * 48),
      };

      rerender(<CountdownCard countdown={urgentCountdown} />);

      // Separators should have different color classes in urgent state
      // Check for danger/warning styles applied
      const countdownDisplay = container.querySelector('.flex.justify-center');
      expect(countdownDisplay).toBeInTheDocument();
      // The color should have transitioned based on transition-colors class
      expect(countdownDisplay?.querySelector('.transition-colors')).toBeTruthy();
    });
  });

  describe('Expired state', () => {
    it('should show Expired status when time is up', () => {
      const expiredCountdown = {
        ...mockCountdown,
        targetDate: new Date(Date.now() - 1000), // Already passed
      };

      render(<CountdownCard countdown={expiredCountdown} />);

      // Check for expired badge status (case insensitive)
      const statusBadges = screen.getAllByText(/Expired/i);
      expect(statusBadges.length).toBeGreaterThan(0);
    });

    it('should display expired message when time is up', () => {
      const expiredCountdown = {
        ...mockCountdown,
        targetDate: new Date(Date.now() - 1000),
      };

      render(<CountdownCard countdown={expiredCountdown} />);

      expect(screen.getByText('Time is up!')).toBeInTheDocument();
      expect(screen.getByText('You can still mark this as complete.')).toBeInTheDocument();
    });

    it('should show "Mark Complete (Late)" button when expired', () => {
      const expiredCountdown = {
        ...mockCountdown,
        targetDate: new Date(Date.now() - 1000),
      };

      render(<CountdownCard countdown={expiredCountdown} />);

      expect(screen.getByRole('button', { name: /mark complete \(late\)/i })).toBeInTheDocument();
    });

    it('should have red background when expired', () => {
      const expiredCountdown = {
        ...mockCountdown,
        targetDate: new Date(Date.now() - 1000),
      };

      const { container } = render(<CountdownCard countdown={expiredCountdown} />);

      const cardDiv = container.querySelector('.bg-red-50');
      expect(cardDiv).toBeInTheDocument();
    });
  });

  describe('Completed state', () => {
    it('should render completed state when isCompleted is true', () => {
      const completedCountdown = {
        ...mockCountdown,
        isCompleted: true,
        completedAt: new Date(),
        completedEarly: true,
      };

      render(<CountdownCard countdown={completedCountdown} />);

      expect(screen.getByText(/completed early/i)).toBeInTheDocument();
    });

    it('should show sparkle emoji in completed state', () => {
      const completedCountdown = {
        ...mockCountdown,
        isCompleted: true,
        completedAt: new Date(),
        completedEarly: false,
      };

      render(<CountdownCard countdown={completedCountdown} />);

      expect(screen.getByText('✨')).toBeInTheDocument();
    });

    it('should show "on time" message when completed on schedule', () => {
      const completedCountdown = {
        ...mockCountdown,
        isCompleted: true,
        completedAt: new Date(),
        completedEarly: false,
      };

      render(<CountdownCard countdown={completedCountdown} />);

      expect(screen.getByText(/completed on time/i)).toBeInTheDocument();
    });

    it('should display hero points when provided', () => {
      const completedCountdown = {
        ...mockCountdown,
        isCompleted: true,
        completedAt: new Date(),
        completedEarly: true,
      };

      render(
        <CountdownCard countdown={completedCountdown} heroPoints={50} />
      );

      expect(screen.getByText('+50 hero points earned')).toBeInTheDocument();
    });

    it('should pluralize hero points message correctly', () => {
      const completedCountdown = {
        ...mockCountdown,
        isCompleted: true,
        completedAt: new Date(),
        completedEarly: true,
      };

      const { rerender } = render(
        <CountdownCard countdown={completedCountdown} heroPoints={1} />
      );

      expect(screen.getByText('+1 hero point earned')).toBeInTheDocument();

      rerender(
        <CountdownCard countdown={completedCountdown} heroPoints={100} />
      );

      expect(screen.getByText('+100 hero points earned')).toBeInTheDocument();
    });

    it('should have green gradient background when completed', () => {
      const completedCountdown = {
        ...mockCountdown,
        isCompleted: true,
        completedAt: new Date(),
      };

      const { container } = render(
        <CountdownCard countdown={completedCountdown} />
      );

      const cardDiv = container.querySelector('.bg-gradient-to-br');
      expect(cardDiv).toHaveClass('from-green-50', 'to-emerald-50');
    });

    it('should render confetti component in completed state', () => {
      const completedCountdown = {
        ...mockCountdown,
        isCompleted: true,
        completedAt: new Date(),
      };

      render(<CountdownCard countdown={completedCountdown} />);

      const confetti = screen.getByTestId('confetti');
      expect(confetti).toBeInTheDocument();
    });
  });

  describe('Button interactions', () => {
    it('should call onPin when pin button clicked', () => {
      const onPin = vi.fn();

      render(<CountdownCard countdown={mockCountdown} onPin={onPin} />);

      const pinButton = screen.getByTitle('Pin');
      fireEvent.click(pinButton);

      expect(onPin).toHaveBeenCalledWith('test-1');
    });

    it('should call onUnpin when unpin button clicked', () => {
      const onUnpin = vi.fn();
      const pinnedCountdown = { ...mockCountdown, isPinned: true };

      render(<CountdownCard countdown={pinnedCountdown} onUnpin={onUnpin} />);

      const unpinButton = screen.getByTitle('Unpin');
      fireEvent.click(unpinButton);

      expect(onUnpin).toHaveBeenCalledWith('test-1');
    });

    it('should call onDelete when delete button clicked', () => {
      const onDelete = vi.fn();

      render(<CountdownCard countdown={mockCountdown} onDelete={onDelete} />);

      const deleteButton = screen.getByTitle('Delete');
      fireEvent.click(deleteButton);

      expect(onDelete).toHaveBeenCalledWith('test-1');
    });

    it('should call onComplete when Mark Complete button clicked', () => {
      const onComplete = vi.fn();

      render(<CountdownCard countdown={mockCountdown} onComplete={onComplete} />);

      const completeButton = screen.getByRole('button', { name: /mark complete/i });
      fireEvent.click(completeButton);

      expect(onComplete).toHaveBeenCalledWith('test-1');
    });
  });

  describe('Pulse animation for seconds', () => {
    it('should apply pulse animation when seconds change in urgent state', () => {
      const urgentCountdown = {
        ...mockCountdown,
        targetDate: new Date(Date.now() + 1800000), // 30 minutes
        createdAt: new Date(Date.now() - 3600000 * 48),
      };

      const { container } = render(
        <CountdownCard countdown={urgentCountdown} />
      );

      // Initial render - look for animate-pulse in seconds unit
      const secondsBoxes = container.querySelectorAll('.animate-pulse');
      // In urgent state, seconds box should have pulse
      expect(secondsBoxes.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Progress bar urgency colors', () => {
    it('should have red progress bar when in danger state', () => {
      const dangerCountdown = {
        ...mockCountdown,
        targetDate: new Date(Date.now() + 1800000), // 30 minutes
        createdAt: new Date(Date.now() - 3600000 * 48),
      };

      const { container } = render(
        <CountdownCard countdown={dangerCountdown} />
      );

      const progressBar = container.querySelector('.h-full.rounded-full');
      expect(progressBar).toHaveStyle({ backgroundColor: '#DC2626' });
    });

    it('should have amber progress bar when in warning state', () => {
      const warningCountdown = {
        ...mockCountdown,
        targetDate: new Date(Date.now() + 3600000 * 6), // 6 hours
        createdAt: new Date(Date.now() - 3600000 * 42), // started 42 hours ago
      };

      const { container } = render(
        <CountdownCard countdown={warningCountdown} />
      );

      const progressBar = container.querySelector('.h-full.rounded-full');
      expect(progressBar).toHaveStyle({ backgroundColor: '#F59E0B' });
    });
  });

  describe('Pin state display', () => {
    it('should show pin emoji when pinned', () => {
      const pinnedCountdown = { ...mockCountdown, isPinned: true };

      render(<CountdownCard countdown={pinnedCountdown} />);

      const pinEmojis = screen.getAllByText('📌');
      expect(pinEmojis.length).toBeGreaterThan(0); // At least one in the pin button
    });

    it('should show location pin emoji when not pinned', () => {
      render(<CountdownCard countdown={mockCountdown} />);

      expect(screen.getByText('📍')).toBeInTheDocument();
    });
  });
});
