'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ChevronRight, Loader2 } from 'lucide-react';
import { trpc } from '@/trpc/client';
import { NotificationItem } from './notification-item';

interface NotificationPanelProps {
  onClose: () => void;
}

/**
 * Notification Panel Component
 * Dropdown panel showing list of notifications with actions
 */
export function NotificationPanel({ onClose }: NotificationPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Get notifications
  const { data: notificationsData, isLoading } = trpc.notifications.list.useQuery({
    limit: 10,
    offset: 0,
  });

  // Mark all as read mutation
  const { mutate: markAllRead } = trpc.notifications.markAllRead.useMutation();

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const notifications = notificationsData?.data?.notifications || [];
  const hasMore = notificationsData?.data?.hasMore || false;

  return (
    <div
      ref={panelRef}
      className="absolute top-full right-0 mt-2 w-96 bg-white rounded-lg shadow-xl z-50 dark:bg-gray-900"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b dark:border-gray-800">
        <h2 className="text-lg font-semibold">Notifications</h2>
        {notifications.length > 0 && (
          <button
            onClick={() => markAllRead()}
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="max-h-96 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <Loader2 size={24} className="animate-spin text-gray-400" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-gray-500">
            <p className="text-center">You're all caught up!</p>
            <p className="text-sm text-gray-400 mt-2">No new notifications</p>
          </div>
        ) : (
          <div className="divide-y dark:divide-gray-800">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onClose={onClose}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="p-4 border-t dark:border-gray-800">
          <Link
            href="/settings/notifications"
            className="flex items-center justify-center text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            onClick={onClose}
          >
            View all notifications
            <ChevronRight size={16} className="ml-1" />
          </Link>
        </div>
      )}
    </div>
  );
}
