'use client';

import { useEffect, useState } from 'react';
import { Bell, Loader2 } from 'lucide-react';
import {
  isBrowserSupported,
  hasNotificationPermission,
  requestNotificationPermission,
  subscribeToPush,
  formatSubscriptionForApi,
  isPushSubscribed,
} from '@/lib/push-manager';
import { trpc } from '@/trpc/client';

/**
 * Enable Notifications Button Component
 * Handles permission request and push subscription
 */
export function EnableNotificationsButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Subscribe push mutation
  const { mutate: subscribePush } = trpc.notifications.subscribePush.useMutation({
    onSuccess: () => {
      setIsSubscribed(true);
    },
  });

  // Check browser support and permission on mount
  useEffect(() => {
    const checkSupport = async () => {
      setIsSupported(isBrowserSupported());
      if (isBrowserSupported()) {
        setHasPermission(hasNotificationPermission());
        const subscribed = await isPushSubscribed();
        setIsSubscribed(subscribed);
      }
    };

    checkSupport();
  }, []);

  const handleEnableNotifications = async () => {
    setIsLoading(true);

    try {
      // Request permission
      const permission = await requestNotificationPermission();
      if (permission !== 'granted') {
        setIsLoading(false);
        return;
      }

      setHasPermission(true);

      // Subscribe to push
      const subscription = await subscribeToPush();
      if (!subscription) {
        setIsLoading(false);
        return;
      }

      // Send subscription to server
      const formatted = formatSubscriptionForApi(subscription);
      subscribePush(formatted as any);
    } catch (error) {
      console.error('Error enabling notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isSupported || isSubscribed) {
    return null;
  }

  return (
    <button
      onClick={handleEnableNotifications}
      disabled={isLoading}
      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
    >
      {isLoading ? (
        <Loader2 size={20} className="animate-spin" />
      ) : (
        <Bell size={20} />
      )}
      {isLoading ? 'Enabling...' : 'Enable Notifications'}
    </button>
  );
}
