import { createTRPCRouter, protectedProcedure } from '../trpc';
import { hasPermission, AdminRole } from '@zhero/admin';
import { z } from 'zod';
import { eq, desc, gte, lte, and, sql, count, asc } from 'drizzle-orm';
import {
  users,
  countdowns,
  auditLogs,
  adminNotes,
  errorLogs,
  adminRoles,
} from '@zhero/database';

/**
 * Middleware to check admin role and permissions
 */
const requireAdminRole = (role: AdminRole | string) => {
  return async (opts: any) => {
    const context = opts.ctx;

    // In a real implementation, fetch admin role from database
    // For now, we'll assume it's passed in the context
    const adminRole = (context.adminRole || 'viewer') as AdminRole;

    if (!hasPermission(adminRole, role)) {
      throw new Error('Insufficient permissions');
    }

    return { ...opts, adminRole };
  };
};

export const adminRouter = createTRPCRouter({
  /**
   * Dashboard - Overview metrics
   */
  dashboard: protectedProcedure.query(async ({ ctx }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalUsers, activeUsersToday, premiumUsers, totalCountdowns, completedToday] =
      await Promise.all([
        ctx.db
          .select({ value: count() })
          .from(users)
          .then((r) => r[0]?.value || 0),

        ctx.db
          .select({ value: count() })
          .from(users)
          .where(
            gte(
              users.lastActiveAt,
              new Date(today.getTime() - 24 * 60 * 60 * 1000)
            )
          )
          .then((r) => r[0]?.value || 0),

        ctx.db
          .select({ value: count() })
          .from(users)
          .where(eq(users.plan, 'PREMIUM'))
          .then((r) => r[0]?.value || 0),

        ctx.db
          .select({ value: count() })
          .from(countdowns)
          .then((r) => r[0]?.value || 0),

        ctx.db
          .select({ value: count() })
          .from(countdowns)
          .where(
            and(
              eq(countdowns.isCompleted, true),
              gte(
                countdowns.completedAt,
                new Date(today.getTime() - 24 * 60 * 60 * 1000)
              )
            )
          )
          .then((r) => r[0]?.value || 0),
      ]);

    const newThisWeek = await ctx.db
      .select({ value: count() })
      .from(users)
      .where(
        gte(
          users.createdAt,
          new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
        )
      )
      .then((r) => r[0]?.value || 0);

    const conversionRate = totalUsers > 0 ? (premiumUsers / totalUsers) * 100 : 0;
    const completionRate = totalCountdowns > 0 ? (completedToday / totalCountdowns) * 100 : 0;

    return {
      users: {
        total: totalUsers,
        activeToday: activeUsersToday,
        newThisWeek,
        premiumCount: premiumUsers,
        conversionRate: Math.round(conversionRate * 100) / 100,
      },
      countdowns: {
        total: totalCountdowns,
        activeCount: totalCountdowns - completedToday,
        completedToday,
        completionRate: Math.round(completionRate * 100) / 100,
      },
      revenue: {
        mtdRevenue: 0, // Placeholder - integrate with payment provider
        mrr: 0,
        arpu: 0,
        churnRate: 0,
      },
      system: {
        activeConnections: 0, // Placeholder - track from metrics table
        errorRate: 0,
        avgResponseTime: 0,
        uptime: 99.9,
      },
    };
  }),

  /**
   * Users - List with pagination and filters
   */
  users: createTRPCRouter({
    list: protectedProcedure
      .input(
        z.object({
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(1).max(100).default(20),
          search: z.string().optional(),
          plan: z.enum(['FREE', 'PREMIUM']).optional(),
          status: z.enum(['active', 'suspended']).optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        // In a real app, verify admin role here
        const offset = (input.page - 1) * input.limit;

        const conditions = [];
        if (input.search) {
          conditions.push(
            sql`(${users.email} ILIKE ${'%' + input.search + '%'} OR ${users.name} ILIKE ${'%' + input.search + '%'})`
          );
        }
        if (input.plan) {
          conditions.push(eq(users.plan, input.plan));
        }

        const where = conditions.length > 0 ? and(...conditions) : undefined;

        const [data, totalCount] = await Promise.all([
          ctx.db
            .select()
            .from(users)
            .where(where)
            .orderBy(desc(users.createdAt))
            .limit(input.limit)
            .offset(offset),

          ctx.db
            .select({ value: count() })
            .from(users)
            .where(where)
            .then((r) => r[0]?.value || 0),
        ]);

        return {
          items: data,
          total: totalCount,
          page: input.page,
          limit: input.limit,
          totalPages: Math.ceil(totalCount / input.limit),
        };
      }),

    /**
     * Get user detail with statistics
     */
    detail: protectedProcedure
      .input(z.object({ userId: z.string() }))
      .query(async ({ ctx, input }) => {
        const user = await ctx.db.query.users.findFirst({
          where: eq(users.id, input.userId),
        });

        if (!user) {
          throw new Error('User not found');
        }

        const countdownCount = await ctx.db
          .select({ value: count() })
          .from(countdowns)
          .where(eq(countdowns.userId, input.userId))
          .then((r) => r[0]?.value || 0);

        const completedCount = await ctx.db
          .select({ value: count() })
          .from(countdowns)
          .where(
            and(
              eq(countdowns.userId, input.userId),
              eq(countdowns.isCompleted, true)
            )
          )
          .then((r) => r[0]?.value || 0);

        const notes = await ctx.db.query.adminNotes.findMany({
          where: eq(adminNotes.userId, input.userId),
        });

        return {
          user,
          stats: {
            countdowns: countdownCount,
            completed: completedCount,
            completionRate: countdownCount > 0 ? (completedCount / countdownCount) * 100 : 0,
          },
          notes,
        };
      }),

    /**
     * Disable user account
     */
    disable: protectedProcedure
      .input(z.object({ userId: z.string(), reason: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        const user = await ctx.db.query.users.findFirst({
          where: eq(users.id, input.userId),
        });

        if (!user) {
          throw new Error('User not found');
        }

        // Update user status
        await ctx.db
          .update(users)
          .set({ isDisabled: true, updatedAt: new Date() })
          .where(eq(users.id, input.userId));

        // Log action
        if (ctx.user) {
          await ctx.db.insert(auditLogs).values({
            adminId: ctx.user.id,
            action: 'user_disabled',
            targetType: 'user',
            targetId: input.userId,
            details: { reason: input.reason },
          });
        }

        return { success: true };
      }),

    /**
     * Enable user account
     */
    enable: protectedProcedure
      .input(z.object({ userId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const user = await ctx.db.query.users.findFirst({
          where: eq(users.id, input.userId),
        });

        if (!user) {
          throw new Error('User not found');
        }

        await ctx.db
          .update(users)
          .set({ isDisabled: false, updatedAt: new Date() })
          .where(eq(users.id, input.userId));

        // Log action
        if (ctx.user) {
          await ctx.db.insert(auditLogs).values({
            adminId: ctx.user.id,
            action: 'user_enabled',
            targetType: 'user',
            targetId: input.userId,
          });
        }

        return { success: true };
      }),

    /**
     * Grant premium to user
     */
    grantPremium: protectedProcedure
      .input(z.object({ userId: z.string(), daysValid: z.number().int().positive().default(30) }))
      .mutation(async ({ ctx, input }) => {
        const user = await ctx.db.query.users.findFirst({
          where: eq(users.id, input.userId),
        });

        if (!user) {
          throw new Error('User not found');
        }

        const expiresAt = new Date(Date.now() + input.daysValid * 24 * 60 * 60 * 1000);

        await ctx.db
          .update(users)
          .set({ plan: 'PREMIUM', planExpiresAt: expiresAt, updatedAt: new Date() })
          .where(eq(users.id, input.userId));

        if (ctx.user) {
          await ctx.db.insert(auditLogs).values({
            adminId: ctx.user.id,
            action: 'premium_granted',
            targetType: 'user',
            targetId: input.userId,
            details: { daysValid: input.daysValid },
          });
        }

        return { success: true };
      }),

    /**
     * Add admin note to user
     */
    addNote: protectedProcedure
      .input(z.object({ userId: z.string(), content: z.string().min(1) }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error('User not authenticated');

        const user = await ctx.db.query.users.findFirst({
          where: eq(users.id, input.userId),
        });

        if (!user) {
          throw new Error('User not found');
        }

        const note = await ctx.db
          .insert(adminNotes)
          .values({
            userId: input.userId,
            adminId: ctx.user.id,
            content: input.content,
          })
          .returning();

        return note[0];
      }),
  }),

  /**
   * Errors - Error log management
   */
  errors: createTRPCRouter({
    list: protectedProcedure
      .input(
        z.object({
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(1).max(100).default(20),
          level: z
            .enum(['debug', 'info', 'warning', 'error', 'critical'])
            .optional(),
          resolved: z.boolean().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const offset = (input.page - 1) * input.limit;

        const conditions = [];
        if (input.level) {
          conditions.push(eq(errorLogs.level, input.level));
        }
        if (input.resolved !== undefined) {
          conditions.push(eq(errorLogs.resolved, input.resolved));
        }

        const where = conditions.length > 0 ? and(...conditions) : undefined;

        const [data, totalCount] = await Promise.all([
          ctx.db
            .select()
            .from(errorLogs)
            .where(where)
            .orderBy(desc(errorLogs.lastOccurrence))
            .limit(input.limit)
            .offset(offset),

          ctx.db
            .select({ value: count() })
            .from(errorLogs)
            .where(where)
            .then((r) => r[0]?.value || 0),
        ]);

        return {
          items: data,
          total: totalCount,
          page: input.page,
          limit: input.limit,
          totalPages: Math.ceil(totalCount / input.limit),
        };
      }),

    /**
     * Resolve an error
     */
    resolve: protectedProcedure
      .input(z.object({ errorId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error('User not authenticated');

        await ctx.db
          .update(errorLogs)
          .set({
            resolved: true,
            resolvedAt: new Date(),
            resolvedBy: ctx.user.id,
          })
          .where(eq(errorLogs.id, input.errorId));

        return { success: true };
      }),
  }),

  /**
   * Audit logs - View audit trail
   */
  audit: createTRPCRouter({
    list: protectedProcedure
      .input(
        z.object({
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(1).max(100).default(50),
          adminId: z.string().optional(),
          action: z.string().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const offset = (input.page - 1) * input.limit;

        const conditions = [];
        if (input.adminId) {
          conditions.push(eq(auditLogs.adminId, input.adminId));
        }
        if (input.action) {
          conditions.push(eq(auditLogs.action, input.action as any));
        }

        const where = conditions.length > 0 ? and(...conditions) : undefined;

        const [data, totalCount] = await Promise.all([
          ctx.db
            .select()
            .from(auditLogs)
            .where(where)
            .orderBy(desc(auditLogs.createdAt))
            .limit(input.limit)
            .offset(offset),

          ctx.db
            .select({ value: count() })
            .from(auditLogs)
            .where(where)
            .then((r) => r[0]?.value || 0),
        ]);

        return {
          items: data,
          total: totalCount,
          page: input.page,
          limit: input.limit,
          totalPages: Math.ceil(totalCount / input.limit),
        };
      }),
  }),
});
