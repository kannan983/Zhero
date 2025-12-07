import webpush from 'web-push';
import { db } from '@zhero/database';
import { pushSubscriptions } from '@zhero/database/schema';
import { eq } from 'drizzle-orm';
import type { PushPayload, SendPushResult } from './types';

/**
 * Initialize VAPID keys for web push
 * Must be called once during application startup
 */
export function initializePushService(): void {
  const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
  const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;

  if (!vapidPublicKey || !vapidPrivateKey) {
    throw new Error(
      'VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY environment variables must be set'
    );
  }

  webpush.setVapidDetails(
    'mailto:support@zhero.app',
    vapidPublicKey,
    vapidPrivateKey
  );
}

/**
 * Send push notification to a user across all their subscriptions
 * Automatically removes stale subscriptions (410/404 errors)
 */
export async function sendPushNotification(
  userId: string,
  payload: PushPayload
): Promise<SendPushResult> {
  // Get all push subscriptions for the user
  const subscriptions = await db
    .select()
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));

  if (subscriptions.length === 0) {
    return {
      success: true,
      successCount: 0,
      failureCount: 0,
      errors: [],
    };
  }

  // Prepare notification payload
  const notificationPayload = JSON.stringify({
    title: payload.title,
    body: payload.body,
    tag: payload.tag,
    url: payload.url,
    countdownId: payload.countdownId,
    type: payload.type,
    data: payload.data || {},
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [100, 50, 100],
    actions: [
      { action: 'view', title: 'View' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
  });

  let successCount = 0;
  let failureCount = 0;
  const errors: Array<{ endpoint: string; error: string }> = [];
  const staleSubs: string[] = [];

  // Send notification to each subscription
  for (const subscription of subscriptions) {
    try {
      const pushSubscriptionObject = {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.p256dh,
          auth: subscription.auth,
        },
      };

      await webpush.sendNotification(
        pushSubscriptionObject,
        notificationPayload
      );
      successCount++;
    } catch (error: any) {
      failureCount++;

      // Handle stale subscriptions
      if (error.statusCode === 410 || error.statusCode === 404) {
        // Gone (410) or Not Found (404) - remove subscription
        staleSubs.push(subscription.id);
      } else {
        // Other errors - log them
        errors.push({
          endpoint: subscription.endpoint,
          error: error.message || 'Unknown error',
        });
      }
    }
  }

  // Remove stale subscriptions
  if (staleSubs.length > 0) {
    await db
      .delete(pushSubscriptions)
      .where(
        pushSubscriptions.id.in(
          staleSubs.map((id) => id)
        )
      );
  }

  return {
    success: failureCount === 0,
    successCount,
    failureCount,
    errors,
  };
}

/**
 * Send push notification to multiple users
 */
export async function sendBulkPushNotification(
  userIds: string[],
  payload: PushPayload
): Promise<Map<string, SendPushResult>> {
  const results = new Map<string, SendPushResult>();

  for (const userId of userIds) {
    const result = await sendPushNotification(userId, payload);
    results.set(userId, result);
  }

  return results;
}
