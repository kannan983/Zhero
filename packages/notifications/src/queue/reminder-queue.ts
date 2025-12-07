import { Queue } from 'bullmq';
import Redis from 'ioredis';
import type { ReminderJob } from '../lib/types';

const redisConnection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

/**
 * BullMQ queue for processing reminders
 */
export const reminderQueue = new Queue<ReminderJob>('reminders', {
  connection: redisConnection,
  defaultJobOptions: {
    removeOnComplete: true,
    removeOnFail: false,
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  },
});

/**
 * Schedule a reminder job to be processed at a specific time
 */
export async function scheduleReminder(
  reminder: ReminderJob,
  sendAt: Date
): Promise<void> {
  const delay = sendAt.getTime() - Date.now();

  // Only schedule if delay is positive (future date)
  if (delay > 0) {
    await reminderQueue.add(reminder, {
      jobId: `reminder-${reminder.id}`,
      delay,
      removeOnComplete: true,
    });
  }
}

/**
 * Cancel a scheduled reminder job
 */
export async function cancelReminder(reminderId: string): Promise<void> {
  const jobId = `reminder-${reminderId}`;
  const job = await reminderQueue.getJob(jobId);

  if (job) {
    await job.remove();
  }
}

/**
 * Get all pending jobs in the queue
 */
export async function getPendingJobs(): Promise<Array<{ id: string; data: ReminderJob }>> {
  const jobs = await reminderQueue.getJobs(['waiting', 'delayed', 'active']);

  return jobs.map((job) => ({
    id: job.id!,
    data: job.data,
  }));
}

/**
 * Close the queue connection
 */
export async function closeQueue(): Promise<void> {
  await reminderQueue.close();
  await redisConnection.quit();
}
