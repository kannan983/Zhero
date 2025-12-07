import { Worker } from 'bullmq';
import Redis from 'ioredis';
import { db } from '@zhero/database';
import { countdowns, notificationPreferences } from '@zhero/database/schema';
import { eq } from 'drizzle-orm';
import { sendPushNotification } from '../lib/push-service';
import { createNotification } from '../lib/notification-service';
import { markReminderAsSent } from '../lib/reminder-service';
import type { ReminderJob } from '../lib/types';

const redisConnection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

/**
 * Process reminder jobs from the queue
 */
export const reminderWorker = new Worker<ReminderJob>(
  'reminders',
  async (job) => {
    const reminder = job.data;

    try {
      // Get countdown details
      const [countdown] = await db
        .select()
        .from(countdowns)
        .where(eq(countdowns.id, reminder.countdownId));

      if (!countdown) {
        console.warn(`Countdown not found: ${reminder.countdownId}`);
        return;
      }

      // Check if countdown is already completed
      if (countdown.isCompleted) {
        console.info(`Countdown already completed: ${reminder.countdownId}`);
        return;
      }

      // Get user preferences
      const [preferences] = await db
        .select()
        .from(notificationPreferences)
        .where(eq(notificationPreferences.userId, reminder.userId));

      const prefs = preferences || {
        pushEnabled: true,
        reminderNotifications: true,
        completionNotifications: true,
        heroPointNotifications: true,
        marketingNotifications: false,
      };

      // Check if user wants reminder notifications
      if (!prefs.reminderNotifications) {
        console.info(`User has disabled reminder notifications: ${reminder.userId}`);
        await markReminderAsSent(reminder.id);
        return;
      }

      // Calculate time remaining
      const now = new Date();
      const timeRemaining = countdown.targetDate.getTime() - now.getTime();
      const daysRemaining = Math.ceil(timeRemaining / (1000 * 60 * 60 * 24));
      const hoursRemaining = Math.ceil(timeRemaining / (1000 * 60 * 60));

      // Build notification message
      let message = '';
      if (daysRemaining > 0) {
        message = `${countdown.title} is ${daysRemaining} day${daysRemaining !== 1 ? 's' : ''} away!`;
      } else {
        message = `${countdown.title} is less than an hour away!`;
      }

      // Send push notification if enabled
      if (prefs.pushEnabled) {
        await sendPushNotification(reminder.userId, {
          title: 'Countdown Reminder',
          body: message,
          tag: `reminder-${reminder.countdownId}`,
          url: `/countdown/${reminder.countdownId}`,
          countdownId: reminder.countdownId,
          type: 'reminder',
          data: {
            countdownId: reminder.countdownId,
            title: countdown.title,
            daysRemaining,
          },
        });
      }

      // Create in-app notification
      await createNotification(reminder.userId, {
        title: 'Countdown Reminder',
        body: message,
        type: 'reminder',
        data: {
          countdownId: reminder.countdownId,
          title: countdown.title,
          targetDate: countdown.targetDate.toISOString(),
        },
      });

      // Mark reminder as sent
      await markReminderAsSent(reminder.id);

      console.info(`Reminder processed successfully: ${reminder.id}`);
    } catch (error) {
      console.error(`Error processing reminder ${reminder.id}:`, error);
      throw error; // Let BullMQ handle retry
    }
  },
  {
    connection: redisConnection,
    concurrency: 10,
  }
);

/**
 * Handle worker events for monitoring
 */
reminderWorker.on('completed', (job) => {
  console.info(`Job completed: ${job.id}`);
});

reminderWorker.on('failed', (job, err) => {
  console.error(`Job failed: ${job?.id}`, err);
});

reminderWorker.on('error', (err) => {
  console.error('Worker error:', err);
});

/**
 * Graceful shutdown
 */
export async function closeWorker(): Promise<void> {
  await reminderWorker.close();
  await redisConnection.quit();
}
