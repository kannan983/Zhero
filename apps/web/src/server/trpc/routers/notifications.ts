import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '../trpc';
import {
  listNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
  getPreferences,
  updatePreferences,
  initializePreferences,
  subscribeUserToPush,
  unsubscribeUserFromPush,
  hasSubscriptions,
} from '@zhero/notifications';

const PushSubscriptionSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string(),
    auth: z.string(),
  }),
  deviceInfo: z.object({
    userAgent: z.string(),
  }).optional(),
});

const PreferencesSchema = z.object({
  pushEnabled: z.boolean().optional(),
  reminderNotifications: z.boolean().optional(),
  completionNotifications: z.boolean().optional(),
  heroPointNotifications: z.boolean().optional(),
  marketingNotifications: z.boolean().optional(),
});

export const notificationsRouter = createTRPCRouter({
  /**
   * List notifications with pagination
   */
  list: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const result = await listNotifications(ctx.user.id, {
          limit: input.limit,
          offset: input.offset,
        });

        return {
          success: true,
          data: {
            notifications: result.notifications,
            total: result.total,
            hasMore: input.offset + input.limit < result.total,
          },
        };
      } catch (error) {
        console.error('List notifications error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch notifications',
        });
      }
    }),

  /**
   * Get unread notification count
   */
  unreadCount: protectedProcedure.query(async ({ ctx }) => {
    try {
      const count = await getUnreadCount(ctx.user.id);

      return {
        success: true,
        data: count,
      };
    } catch (error) {
      console.error('Get unread count error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch unread count',
      });
    }
  }),

  /**
   * Mark a single notification as read
   */
  markRead: protectedProcedure
    .input(z.object({ notificationId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await markAsRead(ctx.user.id, input.notificationId);

        return {
          success: true,
          message: 'Notification marked as read',
        };
      } catch (error) {
        console.error('Mark as read error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to mark notification as read',
        });
      }
    }),

  /**
   * Mark all notifications as read
   */
  markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      await markAllAsRead(ctx.user.id);

      return {
        success: true,
        message: 'All notifications marked as read',
      };
    } catch (error) {
      console.error('Mark all as read error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to mark all notifications as read',
      });
    }
  }),

  /**
   * Delete a notification
   */
  delete: protectedProcedure
    .input(z.object({ notificationId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await deleteNotification(ctx.user.id, input.notificationId);

        return {
          success: true,
          message: 'Notification deleted',
        };
      } catch (error) {
        console.error('Delete notification error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete notification',
        });
      }
    }),

  /**
   * Get notification preferences
   */
  preferences: protectedProcedure.query(async ({ ctx }) => {
    try {
      const preferences = await getPreferences(ctx.user.id);

      return {
        success: true,
        data: preferences,
      };
    } catch (error) {
      console.error('Get preferences error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch notification preferences',
      });
    }
  }),

  /**
   * Update notification preferences
   */
  updatePreferences: protectedProcedure
    .input(PreferencesSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const updated = await updatePreferences(ctx.user.id, input);

        return {
          success: true,
          data: updated,
          message: 'Preferences updated successfully',
        };
      } catch (error) {
        console.error('Update preferences error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update notification preferences',
        });
      }
    }),

  /**
   * Subscribe to push notifications
   */
  subscribePush: protectedProcedure
    .input(PushSubscriptionSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // Initialize preferences if not already done
        await initializePreferences(ctx.user.id);

        // Subscribe user to push
        await subscribeUserToPush(ctx.user.id, {
          endpoint: input.endpoint,
          keys: input.keys,
          deviceInfo: input.deviceInfo,
        });

        return {
          success: true,
          message: 'Successfully subscribed to push notifications',
        };
      } catch (error) {
        console.error('Subscribe push error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to subscribe to push notifications',
        });
      }
    }),

  /**
   * Unsubscribe from push notifications
   */
  unsubscribePush: protectedProcedure
    .input(z.object({ endpoint: z.string().url() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await unsubscribeUserFromPush(ctx.user.id, input.endpoint);

        return {
          success: true,
          message: 'Successfully unsubscribed from push notifications',
        };
      } catch (error) {
        console.error('Unsubscribe push error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to unsubscribe from push notifications',
        });
      }
    }),

  /**
   * Check if user has push subscriptions
   */
  hasPushSubscriptions: protectedProcedure.query(async ({ ctx }) => {
    try {
      const has = await hasSubscriptions(ctx.user.id);

      return {
        success: true,
        data: has,
      };
    } catch (error) {
      console.error('Check push subscriptions error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to check push subscriptions',
      });
    }
  }),
});
