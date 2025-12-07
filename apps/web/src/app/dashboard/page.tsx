'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { CountdownList } from '@/components/countdown/countdown-list';
import { CountdownForm } from '@/components/countdown/countdown-form';
import { trpc } from '@/trpc/client';
import type { CreateCountdownInput } from '@/server/trpc/schemas';

export default function DashboardPage() {
  const router = useRouter();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createError, setCreateError] = useState<string>();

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

  const countdowns = countdownsData?.data || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="border-b bg-white p-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-indigo-600">Zhero</h1>
          <Button onClick={handleLogout} variant="outline">
            Logout
          </Button>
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
            onDelete={handleDelete}
            showCompleted={true}
          />
        )}
      </main>
    </div>
  );
}
