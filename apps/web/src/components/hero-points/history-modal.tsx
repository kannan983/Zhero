'use client';

import { useEffect, useState } from 'react';
import { trpc } from '@/trpc/client';
import { Star, X, Flame, Trophy } from 'lucide-react';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HistoryModal({ isOpen, onClose }: HistoryModalProps) {
  const [mounted, setMounted] = useState(false);
  const [offset, setOffset] = useState(0);
  const limit = 10;

  const { data: historyData, isLoading } = trpc.heroPoints.history.useQuery(
    { limit: limit + 1, offset },
    { enabled: isOpen && mounted }
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isOpen) {
    return null;
  }

  const history = historyData?.data?.history ?? [];
  const hasMore = historyData?.data?.hasMore ?? false;

  const getReasonIcon = (reason: string) => {
    switch (reason) {
      case 'early_completion':
        return <Star className="w-4 h-4 text-yellow-600" />;
      case 'streak_bonus':
        return <Flame className="w-4 h-4 text-orange-600" />;
      case 'first_completion':
        return <Trophy className="w-4 h-4 text-amber-600" />;
      default:
        return <Star className="w-4 h-4" />;
    }
  };

  const getReasonLabel = (reason: string) => {
    switch (reason) {
      case 'early_completion':
        return 'Early Completion';
      case 'streak_bonus':
        return 'Streak Bonus';
      case 'first_completion':
        return 'First Completion';
      default:
        return reason;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        />

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-lg shadow-xl transform transition-all sm:my-8 sm:align-middle sm:w-full sm:max-w-2xl">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">Hero Points History</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />
                ))}
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-12">
                <Star className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No hero points earned yet</p>
                <p className="text-sm text-gray-400 mt-1">
                  Complete countdowns early to start earning points
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="flex-shrink-0">
                        {getReasonIcon(entry.reason)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">
                          {getReasonLabel(entry.reason)}
                        </p>
                        {entry.countdownTitle && (
                          <p className="text-xs text-gray-500 truncate">
                            {entry.countdownTitle}
                          </p>
                        )}
                        <p className="text-xs text-gray-400">
                          {new Date(entry.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <span className="text-lg font-bold text-yellow-600">
                        +{entry.points}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer with pagination */}
          {history.length > 0 && (
            <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setOffset(Math.max(0, offset - limit))}
                disabled={offset === 0}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <button
                onClick={() => setOffset(offset + limit)}
                disabled={!hasMore}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
