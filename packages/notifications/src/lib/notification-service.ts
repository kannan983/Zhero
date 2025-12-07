import { db } from '@zhero/database';
import {
  notifications,
  type NewNotification,
  type Notification,
} from '@zhero/database/schema';
import { eq, and, desc } from 'drizzle-orm';
import type { NotificationType } from '@zhero/database/schema';

/**
 * Create a new in-app notification for a user
 */
export async function createNotification(
  userId: string,
  input: {
    title: string;
    body: string;
    type: 'reminder' | 't-zero' | 'hero-points' | 'system';
    data?: Record<string, any>;
  }
): Promise<Notification> {
  const [notification] = await db
    .insert(notifications)
    .values({
      userId,
      title: input.title,
      body: input.body,
      type: input.type,
      data: input.data,
      isRead: false,
    })
    .returning();

  return notification;
}

/**
 * Get notifications for a user with pagination
 */
export async function listNotifications(
  userId: string,
  options: {
    limit?: number;
    offset?: number;
  } = {}
): Promise<{ notifications: Notification[]; total: number }> {
  const limit = options.limit ?? 20;
  const offset = options.offset ?? 0;

  // Get notifications
  const results = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit)
    .offset(offset);

  // Get total count
  const [{ count }] = await db
    .select({ count: notifications.id.count() })
    .from(notifications)
    .where(eq(notifications.userId, userId));

  return {
    notifications: results,
    total: parseInt(count.toString(), 10),
  };
}

/**
 * Get unread notification count for a user
 */
export async function getUnreadCount(userId: string): Promise<number> {
  const [{ count }] = await db
    .select({ count: notifications.id.count() })
    .from(notifications)
    .where(
      and(
        eq(notifications.userId, userId),
        eq(notifications.isRead, false)
      )
    );

  return parseInt(count.toString(), 10);
}

/**
 * Mark a single notification as read
 */
export async function markAsRead(
  userId: string,
  notificationId: string
): Promise<void> {
  await db
    .update(notifications)
    .set({ isRead: true })
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.userId, userId)
      )
    );
}

/**
 * Mark all notifications as read for a user
 */
export async function markAllAsRead(userId: string): Promise<void> {
  await db
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.userId, userId));
}

/**
 * Delete a notification
 */
export async function deleteNotification(
  userId: string,
  notificationId: string
): Promise<void> {
  await db
    .delete(notifications)
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.userId, userId)
      )
    );
}

/**
 * Delete all notifications for a user
 */
export async function deleteAllNotifications(userId: string): Promise<void> {
  await db
    .delete(notifications)
    .where(eq(notifications.userId, userId));
}

/**
 * Get recent notifications of a specific type
 */
export async function getNotificationsByType(
  userId: string,
  type: 'reminder' | 't-zero' | 'hero-points' | 'system',
  limit: number = 10
): Promise<Notification[]> {
  return db
    .select()
    .from(notifications)
    .where(
      and(
        eq(notifications.userId, userId),
        eq(notifications.type, type)
      )
    )
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}
