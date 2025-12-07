import { db } from '@zhero/database';
import { pushSubscriptions, type PushSubscription } from '@zhero/database/schema';
import { eq, and } from 'drizzle-orm';
import type { PushSubscriptionKeys, DeviceInfo } from './types';

/**
 * Subscribe a user to push notifications
 */
export async function subscribeUserToPush(
  userId: string,
  subscription: {
    endpoint: string;
    keys: PushSubscriptionKeys;
    deviceInfo?: DeviceInfo;
  }
): Promise<PushSubscription> {
  // Check if this subscription already exists
  const existing = await db
    .select()
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.endpoint, subscription.endpoint));

  if (existing.length > 0) {
    // Subscription already exists, return it
    return existing[0];
  }

  // Create new subscription
  const [created] = await db
    .insert(pushSubscriptions)
    .values({
      userId,
      endpoint: subscription.endpoint,
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
      deviceInfo: subscription.deviceInfo,
    })
    .returning();

  return created;
}

/**
 * Unsubscribe a user from push notifications
 */
export async function unsubscribeUserFromPush(
  userId: string,
  endpoint: string
): Promise<void> {
  await db
    .delete(pushSubscriptions)
    .where(
      and(
        eq(pushSubscriptions.userId, userId),
        eq(pushSubscriptions.endpoint, endpoint)
      )
    );
}

/**
 * Get all push subscriptions for a user
 */
export async function getUserSubscriptions(userId: string): Promise<PushSubscription[]> {
  return db
    .select()
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));
}

/**
 * Check if user has any push subscriptions
 */
export async function hasSubscriptions(userId: string): Promise<boolean> {
  const [result] = await db
    .select({ count: pushSubscriptions.id.count() })
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));

  return parseInt(result.count.toString(), 10) > 0;
}

/**
 * Remove a specific push subscription
 */
export async function removePushSubscription(subscriptionId: string): Promise<void> {
  await db.delete(pushSubscriptions).where(eq(pushSubscriptions.id, subscriptionId));
}

/**
 * Clear all push subscriptions for a user (e.g., on logout)
 */
export async function clearUserSubscriptions(userId: string): Promise<void> {
  await db
    .delete(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));
}
