'use client';

import { useRouter } from 'next/navigation';
import { X, Clock, Zap, Gift, AlertCircle } from 'lucide-react';
import { trpc } from '@/trpc/client';
import { type Notification } from '@zhero/database/schema';
import { formatDistanceToNow } from 'date-fns';

interface NotificationItemProps {
  notification: Notification;
  onClose?: () => void;
}

/**
 * Notification Item Component
 * Single notification row with icon, title, body, and actions
 */
export function NotificationItem({ notification, onClose }: NotificationItemProps) {
  const router = useRouter();
  const utils = trpc.useUtils();

  // Mark as read mutation
  const { mutate: markAsRead } = trpc.notifications.markRead.useMutation({
    onSuccess: () => {
      utils.notifications.unreadCount.invalidate();
      utils.notifications.list.invalidate();
    },
  });

  // Delete mutation
  const { mutate: deleteNotification, isPending } = trpc.notifications.delete.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
    },
  });

  // Get icon based on notification type
  const getIcon = () => {
    switch (notification.type) {
      case 'reminder':
        return <Clock size={20} className="text-blue-500" />;
      case 't-zero':
        return <Zap size={20} className="text-yellow-500" />;
      case 'hero-points':
        return <Gift size={20} className="text-purple-500" />;
      case 'system':
        return <AlertCircle size={20} className="text-gray-500" />;
      default:
        return <AlertCircle size={20} className="text-gray-500" />;
    }
  };

  // Navigate to countdown if available
  const handleClick = () => {
    if (!notification.isRead) {
      markAsRead({ notificationId: notification.id });
    }

    const countdownId = notification.data?.countdownId as string | undefined;
    if (countdownId) {
      router.push(`/countdown/${countdownId}`);
    }

    onClose?.();
  };

  return (
    <div
      className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors ${
        !notification.isRead ? 'bg-blue-50 dark:bg-blue-900/20' : ''
      }`}
      onClick={handleClick}
    >
      <div className="flex gap-3">
        {/* Icon */}
        <div className="flex-shrink-0 mt-1">{getIcon()}</div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white truncate">
              {notification.title}
            </h3>
            {!notification.isRead && (
              <div className="flex-shrink-0 w-2 h-2 rounded-full bg-blue-500 mt-1.5" />
            )}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
            {notification.body}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
          </p>
        </div>

        {/* Delete Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteNotification({ notificationId: notification.id });
          }}
          disabled={isPending}
          className="flex-shrink-0 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors disabled:opacity-50"
          aria-label="Delete notification"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
