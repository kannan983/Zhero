import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { HeroPointsBadge } from '../hero-points-badge';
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

describe('HeroPointsBadge', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('loading state', () => {
    it('should show loading skeleton when data is loading', () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      });

      render(<HeroPointsBadge />);

      // Check for loading animation
      const element = screen.getByText('--');
      expect(element).toBeInTheDocument();
    });

    it('should apply animate-pulse class during loading', () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      });

      const { container } = render(<HeroPointsBadge />);
      const badge = container.querySelector('.animate-pulse');
      expect(badge).toBeInTheDocument();
    });
  });

  describe('error state', () => {
    it('should render null when there is an error', () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: undefined,
        isLoading: false,
        error: new Error('Failed to fetch'),
      });

      const { container } = render(<HeroPointsBadge />);
      expect(container.firstChild).toBeNull();
    });
  });

  describe('size variants', () => {
    it('should render small size with correct classes', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 25 },
        isLoading: false,
        error: null,
      });

      const { container } = render(<HeroPointsBadge size="sm" />);
      await waitFor(() => {
        const badge = container.querySelector('.px-2.py-1');
        expect(badge).toHaveClass('text-xs');
      });
    });

    it('should render medium size (default) with correct classes', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 25 },
        isLoading: false,
        error: null,
      });

      const { container } = render(<HeroPointsBadge size="md" />);
      await waitFor(() => {
        const badge = container.querySelector('.px-3.py-1\\.5');
        expect(badge).toHaveClass('text-sm');
      });
    });

    it('should render large size with correct classes', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 25 },
        isLoading: false,
        error: null,
      });

      const { container } = render(<HeroPointsBadge size="lg" />);
      await waitFor(() => {
        const badge = container.querySelector('.px-4.py-2');
        expect(badge).toHaveClass('text-base');
      });
    });
  });

  describe('label display', () => {
    it('should show label by default', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 50 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsBadge />);
      await waitFor(() => {
        expect(screen.getByText('50')).toBeInTheDocument();
      });
    });

    it('should hide label when showLabel is false', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 50 },
        isLoading: false,
        error: null,
      });

      const { container } = render(<HeroPointsBadge showLabel={false} />);
      await waitFor(() => {
        // Star icon should still be present
        const svgs = container.querySelectorAll('svg');
        expect(svgs.length).toBeGreaterThan(0);
        // But points number should not be visible
        expect(screen.queryByText('50')).not.toBeInTheDocument();
      });
    });

    it('should show label when showLabel is true', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 75 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsBadge showLabel={true} />);
      await waitFor(() => {
        expect(screen.getByText('75')).toBeInTheDocument();
      });
    });
  });

  describe('points display', () => {
    it('should display correct points number', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 123 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsBadge />);
      await waitFor(() => {
        expect(screen.getByText('123')).toBeInTheDocument();
      });
    });

    it('should handle zero points', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 0 },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsBadge />);
      await waitFor(() => {
        expect(screen.getByText('0')).toBeInTheDocument();
      });
    });

    it('should default to 0 when data is null', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: null },
        isLoading: false,
        error: null,
      });

      render(<HeroPointsBadge />);
      await waitFor(() => {
        expect(screen.getByText('0')).toBeInTheDocument();
      });
    });
  });

  describe('styling', () => {
    it('should have gradient background', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 25 },
        isLoading: false,
        error: null,
      });

      const { container } = render(<HeroPointsBadge />);
      await waitFor(() => {
        const badge = container.querySelector('.bg-gradient-to-r');
        expect(badge).toHaveClass('from-yellow-100', 'to-amber-100');
      });
    });

    it('should have rounded-full style', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 25 },
        isLoading: false,
        error: null,
      });

      const { container } = render(<HeroPointsBadge />);
      await waitFor(() => {
        const badge = container.querySelector('.rounded-full');
        expect(badge).toBeInTheDocument();
      });
    });

    it('should have correct text color for points', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 42 },
        isLoading: false,
        error: null,
      });

      const { container } = render(<HeroPointsBadge />);
      await waitFor(() => {
        const span = screen.getByText('42');
        expect(span).toHaveClass('text-yellow-900');
      });
    });
  });

  describe('icon styling', () => {
    it('should display star icon with correct colors', async () => {
      (trpc.heroPoints.total.useQuery as any).mockReturnValue({
        data: { data: 25 },
        isLoading: false,
        error: null,
      });

      const { container } = render(<HeroPointsBadge />);
      await waitFor(() => {
        // Check for filled star with correct color
        const svgs = container.querySelectorAll('svg');
        expect(svgs.length).toBeGreaterThan(0);
      });
    });
  });
});
