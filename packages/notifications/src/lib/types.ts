/**
 * Web Push API subscription keys
 */
export interface PushSubscriptionKeys {
  p256dh: string;
  auth: string;
}

/**
 * Device information stored with push subscription
 */
export interface DeviceInfo {
  userAgent?: string;
  browser?: string;
  os?: string;
}

/**
 * Push notification payload
 */
export interface PushPayload {
  title: string;
  body: string;
  tag: string;
  url?: string;
  countdownId?: string;
  type: 'reminder' | 't-zero' | 'hero-points' | 'system';
  data?: Record<string, any>;
}

/**
 * Reminder job data for BullMQ
 */
export interface ReminderJob {
  id: string;
  countdownId: string;
  userId: string;
  type: 'hour' | 'day' | 'week' | 'custom';
}

/**
 * Result of sending push notification
 */
export interface SendPushResult {
  success: boolean;
  successCount: number;
  failureCount: number;
  errors: { endpoint: string; error: string }[];
}

/**
 * Notification preference settings
 */
export interface NotificationPreferences {
  pushEnabled: boolean;
  reminderNotifications: boolean;
  completionNotifications: boolean;
  heroPointNotifications: boolean;
  marketingNotifications: boolean;
}
