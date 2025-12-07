import { db } from '@zhero/database';
import {
  notificationPreferences,
  type NotificationPreferences,
  type NewNotificationPreferences,
} from '@zhero/database/schema';
import { eq } from 'drizzle-orm';

/**
 * Get notification preferences for a user
 * Returns default preferences if not found
 */
export async function getPreferences(
  userId: string
): Promise<NotificationPreferences> {
  const [preferences] = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, userId));

  if (preferences) {
    return preferences;
  }

  // Return default preferences
  return {
    userId,
    pushEnabled: true,
    reminderNotifications: true,
    completionNotifications: true,
    heroPointNotifications: true,
    marketingNotifications: false,
    updatedAt: new Date(),
  };
}

/**
 * Update notification preferences for a user
 */
export async function updatePreferences(
  userId: string,
  input: Partial<Omit<NotificationPreferences, 'userId' | 'updatedAt'>>
): Promise<NotificationPreferences> {
  const existing = await getPreferences(userId);

  if (!existing) {
    // Create new preferences
    const [created] = await db
      .insert(notificationPreferences)
      .values({
        userId,
        ...input,
      })
      .returning();

    return created;
  }

  // Update existing preferences
  const [updated] = await db
    .update(notificationPreferences)
    .set({
      ...input,
      updatedAt: new Date(),
    })
    .where(eq(notificationPreferences.userId, userId))
    .returning();

  return updated;
}

/**
 * Initialize default preferences for a new user
 */
export async function initializePreferences(userId: string): Promise<NotificationPreferences> {
  const [preferences] = await db
    .insert(notificationPreferences)
    .values({
      userId,
      pushEnabled: true,
      reminderNotifications: true,
      completionNotifications: true,
      heroPointNotifications: true,
      marketingNotifications: false,
    })
    .onConflictDoNothing()
    .returning();

  if (preferences) {
    return preferences;
  }

  // Already exists, return it
  return getPreferences(userId);
}

/**
 * Check if a specific notification type is enabled for a user
 */
export async function isNotificationTypeEnabled(
  userId: string,
  type: 'reminder' | 't-zero' | 'hero-points' | 'system'
): Promise<boolean> {
  const prefs = await getPreferences(userId);

  if (!prefs.pushEnabled) {
    return false;
  }

  switch (type) {
    case 'reminder':
      return prefs.reminderNotifications;
    case 't-zero':
      return prefs.completionNotifications;
    case 'hero-points':
      return prefs.heroPointNotifications;
    case 'system':
      return true; // System notifications always enabled
    default:
      return false;
  }
}
