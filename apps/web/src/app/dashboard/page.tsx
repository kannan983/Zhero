'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { CountdownList } from '@/components/countdown/countdown-list';
import { CountdownForm } from '@/components/countdown/countdown-form';
import { HeroPointsBadge } from '@/components/hero-points';
import { trpc } from '@/trpc/client';
import type { CreateCountdownInput } from '@/server/trpc/schemas';

// Password confirmation modal component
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Complete Countdown</h3>
        <p className="text-sm text-gray-600 mb-4">
          Enter your password to mark "<span className="font-medium">{title}</span>" as complete.
        </p>
        <form onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 mb-4 focus:border-indigo-500 focus:ring-indigo-500"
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
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !password}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {isLoading ? 'Completing...' : 'Complete'}
            </Button>
          </div>
        </form>
      </div>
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

  // Check authentication
  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      router.push('/login');
    }
  }, [router]);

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
      // Store completion result for celebration animation
      if (data.heroPoints) {
        setCompletionResult({
          countdownId: data.data.id,
          heroPoints: data.heroPoints.pointsAwarded,
        });
        // Clear completion result after animation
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="border-b bg-white p-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-indigo-600">Zhero</h1>
          <div className="flex items-center gap-4">
            <HeroPointsBadge size="md" />
            <Button onClick={handleLogout} variant="outline">
              Logout
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6">
        {/* Create Button / Form Toggle */}
        <div className="mb-8">
          {!showCreateForm ? (
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Your Countdowns</h2>
                <p className="text-gray-600 mt-1">
                  {countdowns.length === 0
                    ? 'Create your first countdown to get started!'
                    : `You have ${countdowns.filter((c) => !c.isCompleted).length} active countdown${countdowns.filter((c) => !c.isCompleted).length !== 1 ? 's' : ''}`}
                </p>
              </div>
              <Button
                onClick={() => setShowCreateForm(true)}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                + New Countdown
              </Button>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Create New Countdown</h2>
                <Button
                  onClick={() => {
                    setShowCreateForm(false);
                    setCreateError(undefined);
                  }}
                  variant="outline"
                >
                  Cancel
                </Button>
              </div>
              <CountdownForm
                onSubmit={handleCreateCountdown}
                isLoading={createMutation.isLoading}
                error={createError}
              />
            </div>
          )}
        </div>

        {/* Countdown List */}
        {!showCreateForm && (
          <CountdownList
            countdowns={countdowns}
            isLoading={isLoading}
            onPin={handlePin}
            onUnpin={handleUnpin}
            onComplete={handleComplete}
            onDelete={handleDelete}
            showCompleted={true}
            completionResult={completionResult}
          />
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
