'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CountdownList } from '@/components/countdown/countdown-list';
import { CountdownForm } from '@/components/countdown/countdown-form';
import { HeroPointsBadge } from '@/components/hero-points';
import { ThemeToggleCompact } from '@/components/theme';
import { trpc } from '@/trpc/client';
import type { CreateCountdownInput } from '@/server/trpc/schemas';

// Password confirmation modal component - Dark Theme
function PasswordModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
  error,
  title,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (password: string) => void;
  isLoading: boolean;
  error?: string;
  title: string;
}) {
  const [password, setPassword] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(password);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 animate-fade-in">
      <div className="card-glow p-8 w-full max-w-md mx-4 animate-scale-in">
        {/* Icon */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center mx-auto mb-6 glow-cyan">
          <svg className="w-8 h-8 text-[hsl(var(--bg-base))]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h3 className="text-2xl font-bold text-center mb-2 font-display text-gradient-cyan">Complete Goal</h3>
        <p className="text-[hsl(var(--text-secondary))] text-center mb-6">
          Enter your password to mark &quot;<span className="font-semibold text-[hsl(var(--text-primary))]">{title}</span>&quot; as complete.
        </p>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="bg-[hsl(var(--coral-500)/0.15)] border border-[hsl(var(--coral-500)/0.3)] rounded-xl p-4 mb-6">
              <p className="text-[hsl(var(--coral-400))] text-sm">{error}</p>
            </div>
          )}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="input-dark w-full mb-6"
            autoFocus
            required
          />
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setPassword('');
                onClose();
              }}
              disabled={isLoading}
              className="flex-1 btn-ghost"
            >
              Cancel
            </Button>
            <button
              type="submit"
              disabled={isLoading || !password}
              className="flex-1 btn-primary disabled:opacity-50"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Processing...
                </span>
              ) : (
                'Complete'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Dashboard Header Component - Dark Theme
function DashboardHeader({ onLogout }: { onLogout: () => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-base)/0.8)] backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center glow-cyan group-hover:scale-105 transition-transform">
              <span className="font-mono font-bold text-xl text-[hsl(var(--bg-base))]">Z</span>
            </div>
            <span className="text-xl font-bold font-display text-gradient-cyan">Zhero</span>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <HeroPointsBadge size="md" />
            <ThemeToggleCompact />
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))] rounded-xl hover:bg-[hsl(var(--bg-subtle))] transition-all"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

// View Toggle Component
function ViewToggle({ viewMode, onChange }: { viewMode: 'grid' | 'list'; onChange: (mode: 'grid' | 'list') => void }) {
  return (
    <div className="flex items-center bg-[hsl(var(--bg-elevated))] rounded-xl p-1 border border-[hsl(var(--border-subtle))]">
      <button
        onClick={() => onChange('grid')}
        className={`p-2 rounded-lg transition-all ${
          viewMode === 'grid'
            ? 'bg-[hsl(var(--cyan-400)/0.15)] text-[hsl(var(--cyan-400))]'
            : 'text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]'
        }`}
        title="Grid View"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      </button>
      <button
        onClick={() => onChange('list')}
        className={`p-2 rounded-lg transition-all ${
          viewMode === 'list'
            ? 'bg-[hsl(var(--cyan-400)/0.15)] text-[hsl(var(--cyan-400))]'
            : 'text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]'
        }`}
        title="List View"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </div>
  );
}

// Compact Stats Bar Component
function StatsBar({ active, completed, total }: { active: number; completed: number; total: number }) {
  return (
    <div className="flex items-center gap-4 text-sm">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-[hsl(var(--cyan-400))] animate-pulse-soft" />
        <span className="text-[hsl(var(--text-muted))]">Active:</span>
        <span className="font-mono font-semibold text-[hsl(var(--cyan-300))]">{active}</span>
      </div>
      <div className="w-px h-4 bg-[hsl(var(--border-subtle))]" />
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
        <span className="text-[hsl(var(--text-muted))]">Done:</span>
        <span className="font-mono font-semibold text-emerald-400">{completed}</span>
      </div>
      <div className="w-px h-4 bg-[hsl(var(--border-subtle))] hidden sm:block" />
      <div className="hidden sm:flex items-center gap-2">
        <span className="text-[hsl(var(--text-muted))]">Total:</span>
        <span className="font-mono font-semibold text-[hsl(var(--text-secondary))]">{total}</span>
      </div>
    </div>
  );
}

// Empty State Component - Dark Theme
function EmptyState({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <div className="text-center py-20">
      {/* Animated Icon */}
      <div className="relative w-32 h-32 mx-auto mb-8">
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-cyan-500 to-cyan-600 opacity-20 blur-2xl animate-pulse-soft" />
        <div className="relative w-full h-full rounded-3xl bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center glow-cyan-lg">
          <svg className="w-16 h-16 text-[hsl(var(--bg-base))]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
      </div>

      <h3 className="text-3xl font-bold font-display mb-3 text-gradient">Start Your Journey</h3>
      <p className="text-[hsl(var(--text-secondary))] max-w-md mx-auto mb-8 text-lg">
        Create your first countdown and track your progress toward becoming a hero.
      </p>

      {/* Terminal-style prompt */}
      <div className="max-w-md mx-auto mb-8 card-dark p-4 text-left">
        <div className="flex items-center gap-2 text-[hsl(var(--text-muted))] font-mono text-sm">
          <span className="text-[hsl(var(--cyan-400))]">$</span>
          <span className="text-[hsl(var(--text-secondary))]">zhero</span>
          <span className="text-[hsl(var(--coral-400))]">create</span>
          <span className="text-[hsl(var(--text-primary))]">--countdown</span>
          <span className="animate-pulse-soft">_</span>
        </div>
      </div>

      <button
        onClick={onCreateClick}
        className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-3"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Create Countdown
      </button>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createError, setCreateError] = useState<string>();
  const [completeModal, setCompleteModal] = useState<{ id: string; title: string } | null>(null);
  const [completeError, setCompleteError] = useState<string>();
  const [completionResult, setCompletionResult] = useState<{
    countdownId: string;
    heroPoints: number;
  } | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Check authentication
  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      router.push('/login');
    }
  }, [router]);

  // Load saved view mode preference
  useEffect(() => {
    const savedViewMode = localStorage.getItem('countdownViewMode') as 'grid' | 'list' | null;
    if (savedViewMode) {
      setViewMode(savedViewMode);
    }
  }, []);

  // Save view mode preference
  const handleViewModeChange = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    localStorage.setItem('countdownViewMode', mode);
  };

  // Fetch countdowns
  const {
    data: countdownsData,
    isLoading,
    refetch,
  } = trpc.countdown.list.useQuery(
    { includeArchived: false, includeCompleted: true },
    {
      retry: false,
      onError: (error) => {
        if (error.data?.code === 'UNAUTHORIZED') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          router.push('/login');
        }
      },
    }
  );

  // Create countdown mutation
  const createMutation = trpc.countdown.create.useMutation({
    onSuccess: () => {
      setShowCreateForm(false);
      setCreateError(undefined);
      refetch();
    },
    onError: (error) => {
      setCreateError(error.message);
    },
  });

  // Pin/Unpin mutations
  const pinMutation = trpc.countdown.pin.useMutation({
    onSuccess: () => refetch(),
  });

  const unpinMutation = trpc.countdown.unpin.useMutation({
    onSuccess: () => refetch(),
  });

  // Delete mutation
  const deleteMutation = trpc.countdown.delete.useMutation({
    onSuccess: () => refetch(),
  });

  // Complete mutation
  const completeMutation = trpc.countdown.complete.useMutation({
    onSuccess: (data) => {
      setCompleteModal(null);
      setCompleteError(undefined);
      if (data.heroPoints) {
        setCompletionResult({
          countdownId: data.data.id,
          heroPoints: data.heroPoints.pointsAwarded,
        });
        setTimeout(() => setCompletionResult(null), 5000);
      }
      refetch();
    },
    onError: (error) => {
      setCompleteError(error.message);
    },
  });

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/login');
  };

  const handleCreateCountdown = async (data: CreateCountdownInput) => {
    await createMutation.mutateAsync(data);
  };

  const handlePin = async (id: string) => {
    await pinMutation.mutateAsync({ id });
  };

  const handleUnpin = async (id: string) => {
    await unpinMutation.mutateAsync({ id });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this countdown?')) {
      await deleteMutation.mutateAsync({ id });
    }
  };

  const handleComplete = async (id: string) => {
    const countdown = countdowns.find((c) => c.id === id);
    if (countdown) {
      setCompleteModal({ id, title: countdown.title });
      setCompleteError(undefined);
    }
  };

  const handleCompleteConfirm = async (password: string) => {
    if (completeModal) {
      await completeMutation.mutateAsync({ id: completeModal.id, password });
    }
  };

  const countdowns = countdownsData?.data || [];
  const activeCountdowns = countdowns.filter((c) => !c.isCompleted);
  const completedCountdowns = countdowns.filter((c) => c.isCompleted);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <DashboardHeader onLogout={handleLogout} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Toolbar */}
        <div className="mb-6">
          {!showCreateForm ? (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              {/* Left: Stats */}
              {countdowns.length > 0 && (
                <StatsBar
                  active={activeCountdowns.length}
                  completed={completedCountdowns.length}
                  total={countdowns.length}
                />
              )}

              {/* Right: Actions */}
              <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                {countdowns.length > 0 && (
                  <ViewToggle viewMode={viewMode} onChange={handleViewModeChange} />
                )}
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="btn-primary inline-flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="hidden sm:inline">New Countdown</span>
                  <span className="sm:hidden">New</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="card-glow p-8 animate-scale-in">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold font-display text-gradient-cyan">Create Countdown</h2>
                  <p className="text-[hsl(var(--text-secondary))] mt-1">Set up a new countdown timer</p>
                </div>
                <button
                  onClick={() => {
                    setShowCreateForm(false);
                    setCreateError(undefined);
                  }}
                  className="p-2 text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))] hover:bg-[hsl(var(--bg-subtle))] rounded-xl transition-all"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <CountdownForm
                onSubmit={handleCreateCountdown}
                isLoading={createMutation.isLoading}
                error={createError}
              />
            </div>
          )}
        </div>

        {/* Countdown Lists */}
        {!showCreateForm && (
          <>
            {countdowns.length === 0 ? (
              <EmptyState onCreateClick={() => setShowCreateForm(true)} />
            ) : (
              <div className="space-y-8">
                {/* Active Countdowns */}
                {activeCountdowns.length > 0 && (
                  <div>
                    <CountdownList
                      countdowns={activeCountdowns}
                      isLoading={isLoading}
                      onPin={handlePin}
                      onUnpin={handleUnpin}
                      onComplete={handleComplete}
                      onDelete={handleDelete}
                      showCompleted={false}
                      completionResult={completionResult}
                      viewMode={viewMode}
                    />
                  </div>
                )}

                {/* Completed Countdowns */}
                {completedCountdowns.length > 0 && (
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      <h2 className="text-sm font-semibold font-display text-[hsl(var(--text-muted))] uppercase tracking-wider">Completed</h2>
                      <span className="text-xs font-mono text-emerald-400">{completedCountdowns.length}</span>
                    </div>
                    <CountdownList
                      countdowns={completedCountdowns}
                      isLoading={false}
                      onDelete={handleDelete}
                      showCompleted={true}
                      completionResult={completionResult}
                      viewMode={viewMode}
                    />
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Password Modal for completing countdown */}
      <PasswordModal
        isOpen={!!completeModal}
        onClose={() => {
          setCompleteModal(null);
          setCompleteError(undefined);
        }}
        onConfirm={handleCompleteConfirm}
        isLoading={completeMutation.isLoading}
        error={completeError}
        title={completeModal?.title || ''}
      />
    </div>
  );
}
