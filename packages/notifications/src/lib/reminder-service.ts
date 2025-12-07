import { db } from '@zhero/database';
import {
  reminders,
  type NewReminder,
  type Reminder,
} from '@zhero/database/schema';
import { eq, and } from 'drizzle-orm';
import { scheduleReminder, cancelReminder } from '../queue/reminder-queue';

/**
 * Calculate reminder times based on target date
 */
function calculateReminderTimes(targetDate: Date): Array<{
  sendAt: Date;
  type: 'hour' | 'day' | 'week' | 'custom';
}> {
  const now = new Date();
  const reminders: Array<{ sendAt: Date; type: 'hour' | 'day' | 'week' | 'custom' }> = [];

  // Week reminder - 7 days before
  const weekBefore = new Date(targetDate);
  weekBefore.setDate(weekBefore.getDate() - 7);
  if (weekBefore > now) {
    reminders.push({ sendAt: weekBefore, type: 'week' });
  }

  // Day reminder - 1 day before
  const dayBefore = new Date(targetDate);
  dayBefore.setDate(dayBefore.getDate() - 1);
  if (dayBefore > now) {
    reminders.push({ sendAt: dayBefore, type: 'day' });
  }

  // Hour reminder - 1 hour before
  const hourBefore = new Date(targetDate);
  hourBefore.setHours(hourBefore.getHours() - 1);
  if (hourBefore > now) {
    reminders.push({ sendAt: hourBefore, type: 'hour' });
  }

  return reminders;
}

/**
 * Create default reminders for a countdown
 * Creates week, day, and hour reminders if target date is far enough in future
 */
export async function createDefaultReminders(
  countdownId: string,
  userId: string,
  targetDate: Date
): Promise<Reminder[]> {
  const reminderTimes = calculateReminderTimes(targetDate);

  if (reminderTimes.length === 0) {
    return [];
  }

  // Create reminders in database
  const created = await db
    .insert(reminders)
    .values(
      reminderTimes.map((reminder) => ({
        countdownId,
        userId,
        sendAt: reminder.sendAt,
        type: reminder.type,
      }))
    )
    .returning();

  // Schedule jobs in BullMQ
  for (const reminder of created) {
    await scheduleReminder(
      {
        id: reminder.id,
        countdownId: reminder.countdownId,
        userId: reminder.userId,
        type: reminder.type,
      },
      reminder.sendAt
    );
  }

  return created;
}

/**
 * Cancel all reminders for a countdown
 * Marks reminders as cancelled and removes pending jobs from queue
 */
export async function cancelReminders(countdownId: string): Promise<void> {
  // Get all active reminders for this countdown
  const activeReminders = await db
    .select()
    .from(reminders)
    .where(
      and(
        eq(reminders.countdownId, countdownId),
        eq(reminders.isCancelled, false),
        eq(reminders.isSent, false)
      )
    );

  // Cancel each reminder
  for (const reminder of activeReminders) {
    // Mark as cancelled in database
    await db
      .update(reminders)
      .set({ isCancelled: true })
      .where(eq(reminders.id, reminder.id));

    // Remove job from queue
    await cancelReminder(reminder.id);
  }
}

/**
 * Reschedule reminders when countdown target date changes
 */
export async function rescheduleReminders(
  countdownId: string,
  newTargetDate: Date
): Promise<Reminder[]> {
  // Cancel existing reminders
  await cancelReminders(countdownId);

  // Get the user ID from first existing reminder
  const existing = await db
    .select()
    .from(reminders)
    .where(eq(reminders.countdownId, countdownId))
    .limit(1);

  if (existing.length === 0) {
    return [];
  }

  const userId = existing[0].userId;

  // Create new reminders with new target date
  return createDefaultReminders(countdownId, userId, newTargetDate);
}

/**
 * Get all reminders for a countdown (active and inactive)
 */
export async function getRemindersByCountdown(
  countdownId: string
): Promise<Reminder[]> {
  return db
    .select()
    .from(reminders)
    .where(eq(reminders.countdownId, countdownId));
}

/**
 * Get pending reminders (not sent, not cancelled)
 */
export async function getPendingReminders(): Promise<Reminder[]> {
  const now = new Date();

  return db
    .select()
    .from(reminders)
    .where(
      and(
        eq(reminders.isSent, false),
        eq(reminders.isCancelled, false),
        reminders.sendAt.lessOrEqual(now)
      )
    );
}

/**
 * Mark reminder as sent
 */
export async function markReminderAsSent(reminderId: string): Promise<void> {
  await db
    .update(reminders)
    .set({
      isSent: true,
      sentAt: new Date(),
    })
    .where(eq(reminders.id, reminderId));
}

/**
 * Get reminder details
 */
export async function getReminder(reminderId: string): Promise<Reminder | null> {
  const [result] = await db
    .select()
    .from(reminders)
    .where(eq(reminders.id, reminderId));

  return result || null;
}
