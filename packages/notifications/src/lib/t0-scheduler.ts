/**
 * T-0 Notification Scheduler
 * Schedules notifications to be sent when countdowns reach their target time (T-0)
 */

import { scheduleReminder } from '../queue/reminder-queue';
import type { ReminderJob } from './types';

/**
 * Schedule a T-0 notification job
 * Calculates the delay from now to the target date and schedules a job
 */
export async function scheduleT0Notification(
  countdownId: string,
  userId: string,
  targetDate: Date
): Promise<void> {
  const now = new Date();
  const delay = targetDate.getTime() - now.getTime();

  // Only schedule if target date is in the future
  if (delay <= 0) {
    console.warn(`Target date is in the past: ${targetDate.toISOString()}`);
    return;
  }

  const t0Job: ReminderJob = {
    id: `t0-${countdownId}`,
    countdownId,
    userId,
    type: 'custom', // Use 'custom' type to differentiate from regular reminders
  };

  await scheduleReminder(t0Job, targetDate);
  console.info(`T-0 notification scheduled for countdown ${countdownId} at ${targetDate.toISOString()}`);
}

/**
 * Cancel a scheduled T-0 notification
 */
export async function cancelT0Notification(countdownId: string): Promise<void> {
  const { cancelReminder } = await import('../queue/reminder-queue');
  const jobId = `t0-${countdownId}`;
  await cancelReminder(jobId);
  console.info(`T-0 notification cancelled for countdown ${countdownId}`);
}

/**
 * Reschedule a T-0 notification with a new target date
 */
export async function rescheduleT0Notification(
  countdownId: string,
  userId: string,
  newTargetDate: Date
): Promise<void> {
  // Cancel the old job
  await cancelT0Notification(countdownId);

  // Schedule the new job
  await scheduleT0Notification(countdownId, userId, newTargetDate);
}
