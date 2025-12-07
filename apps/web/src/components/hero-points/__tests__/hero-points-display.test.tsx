import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { HeroPointsDisplay } from '../hero-points-display';
import { trpc } from '@/trpc/client';

// Mock trpc
vi.mock('@/trpc/client', () => ({
  trpc: {
    heroPoints: {
      total: {
        useQuery: vi.fn(),
      },
    },
  },
}));

describe('HeroPointsDisplay', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('loading state', () => {
    it('should show loading skeleton when data is loading', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      });

      const { container } = render(<HeroPointsDisplay />);

      // Check for loading animation
      const skeleton = container.querySelector('.animate-pulse');
      expect(skeleton).toBeInTheDocument();
    });

    it('should show loading state with placeholder text', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      });

      const { container } = render(<HeroPointsDisplay />);
      const text = container.textContent;
      expect(text).toContain('--');
    });
  });

  describe('error state', () => {
    it('should render null when there is an error', () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: undefined,
        isLoading: false,
        error: new Error('Failed to fetch'),
      });

      const { container } = render(<HeroPointsDisplay />);
      expect(container.firstChild).toBeNull();
    });

    it('should render null when data is undefined', () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: undefined,
        isLoading: false,
        error: null,
      });

      const { container } = render(<HeroPointsDisplay />);
      expect(container.firstChild).toBeNull();
    });
  });

  describe('compact mode', () => {
    it('should render compact version with correct size classes', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 50 },
        isLoading: false,
        error: null,
      });

      const { container } = render(<HeroPointsDisplay compact={true} />);
      await waitFor(() => {
        expect(screen.getByText('50')).toBeInTheDocument();
      });

      const badge = container.querySelector('.px-2.py-1');
      expect(badge).toBeInTheDocument();
    });

    it('should display points in compact mode', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 75 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsDisplay compact={true} />);
      await waitFor(() => {
        expect(screen.getByText('75')).toBeInTheDocument();
      });
    });
  });

  describe('level calculation', () => {
    it('should show Novice level for 0 points', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 0 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsDisplay />);
      await waitFor(() => {
        expect(screen.getByText('Novice')).toBeInTheDocument();
        expect(screen.getByText('🌱')).toBeInTheDocument();
      });
    });

    it('should show Apprentice level for 10+ points', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 15 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsDisplay />);
      await waitFor(() => {
        expect(screen.getByText('Apprentice')).toBeInTheDocument();
        expect(screen.getByText('📚')).toBeInTheDocument();
      });
    });

    it('should show Warrior level for 25+ points', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 30 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsDisplay />);
      await waitFor(() => {
        expect(screen.getByText('Warrior')).toBeInTheDocument();
        expect(screen.getByText('⚔️')).toBeInTheDocument();
      });
    });

    it('should show Champion level for 50+ points', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 60 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsDisplay />);
      await waitFor(() => {
        expect(screen.getByText('Champion')).toBeInTheDocument();
        expect(screen.getByText('👑')).toBeInTheDocument();
      });
    });

    it('should show Legend level for 100+ points', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 120 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsDisplay />);
      await waitFor(() => {
        expect(screen.getByText('Legend')).toBeInTheDocument();
        expect(screen.getByText('✨')).toBeInTheDocument();
      });
    });
  });

  describe('progress display', () => {
    it('should display progress towards next level', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 15 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsDisplay />);
      await waitFor(() => {
        // 15 points in Apprentice (10-25 range), so 5 out of 15 = 33%
        expect(screen.getByText(/5 \/ 15 points/)).toBeInTheDocument();
        expect(screen.getByText('33%')).toBeInTheDocument();
      });
    });

    it('should show 100% progress at max level', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 150 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsDisplay />);
      await waitFor(() => {
        expect(screen.getByText('Maximum level reached!')).toBeInTheDocument();
      });
    });

    it('should display points and total in progress bar', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 30 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsDisplay />);
      await waitFor(() => {
        // 30 points in Warrior (25-50 range), so 5 out of 25 = 20%
        expect(screen.getByText(/5 \/ 25 points/)).toBeInTheDocument();
      });
    });
  });

  describe('points display', () => {
    it('should display total points in badge', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 42 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsDisplay />);
      await waitFor(() => {
        expect(screen.getByText('42')).toBeInTheDocument();
      });
    });

    it('should display current level text', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 50 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsDisplay />);
      await waitFor(() => {
        expect(screen.getByText('Current Level')).toBeInTheDocument();
      });
    });
  });

  describe('showLevel prop', () => {
    it('should show level info when showLevel is true (default)', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 50 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsDisplay showLevel={true} />);
      await waitFor(() => {
        expect(screen.getByText('Champion')).toBeInTheDocument();
      });
    });
  });

  describe('hydration', () => {
    it('should not render until mounted', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 50 },
        isLoading: false,
        error: null,
      });

      const { rerender } = render(<HeroPointsDisplay />);

      // Initially loading
      await waitFor(() => {
        // After mount
        expect(screen.getByText('50')).toBeInTheDocument();
      });
    });
  });

  describe('star icon', () => {
    it('should display star icon in display', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 25 },
        isLoading: false,
        error: null,
      });

      const { container } = render(<HeroPointsDisplay />);
      await waitFor(() => {
        // Check for SVG with star-like class
        const svgs = container.querySelectorAll('svg');
        expect(svgs.length).toBeGreaterThan(0);
      });
    });
  });
});
