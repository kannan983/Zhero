'use client';

import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { trpc } from '@/trpc/client';
import { NotificationPanel } from './notification-panel';

/**
 * Notification Bell Component
 * Displays bell icon with unread count badge
 * Opens dropdown panel on click
 */
export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Get unread count
  const { data: unreadData } = trpc.notifications.unreadCount.useQuery(undefined, {
    refetchInterval: 30000, // Poll every 30 seconds
  });

  useEffect(() => {
    if (unreadData?.data !== undefined) {
      setUnreadCount(unreadData.data);
    }
  }, [unreadData]);

  const displayCount = unreadCount > 9 ? '9+' : unreadCount;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors dark:text-gray-300 dark:hover:bg-gray-800"
        aria-label="Notifications"
      >
        <Bell size={24} />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-500 rounded-full">
            {displayCount}
          </span>
        )}
      </button>

      {isOpen && (
        <NotificationPanel onClose={() => setIsOpen(false)} />
      )}
    </div>
  );
}
