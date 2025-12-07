import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { CountdownService } from '@zhero/countdown';
import { HeroPointsService } from '@zhero/hero-points';
import { verifyPassword } from '@zhero/auth';
import { users } from '@zhero/database';
import { eq } from 'drizzle-orm';

import { createTRPCRouter, protectedProcedure } from '../trpc';
import {
  createCountdownSchema,
  updateCountdownSchema,
  completeCountdownSchema,
  countdownListSchema,
} from '../schemas';

export const countdownRouter = createTRPCRouter({
  // List user's countdowns
  list: protectedProcedure
    .input(countdownListSchema)
    .query(async ({ ctx, input }) => {
      try {
        const service = new CountdownService(ctx.db, verifyPassword);
        const result = await service.list(ctx.user.id, {
          includeArchived: input.includeArchived,
          includeCompleted: input.includeCompleted,
          sort: input.sort,
          order: input.order,
        });

        return {
          success: true,
          data: result,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('List countdowns error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch countdowns',
        });
      }
    }),

  // Get single countdown
  get: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, 'Countdown ID is required'),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const service = new CountdownService(ctx.db, verifyPassword);
        const countdown = await service.get(ctx.user.id, input.id);

        return {
          success: true,
          data: countdown,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('Get countdown error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch countdown',
        });
      }
    }),

  // Create countdown
  create: protectedProcedure
    .input(createCountdownSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // Get user plan
        const [user] = await ctx.db
          .select()
          .from(users)
          .where(eq(users.id, ctx.user.id));

        if (!user) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'User not found',
          });
        }

        const service = new CountdownService(ctx.db, verifyPassword);
        const countdown = await service.create(ctx.user.id, user.plan, {
          title: input.title,
          description: input.description,
          targetDate: input.targetDate,
          color: input.color,
          icon: input.icon,
        });

        return {
          success: true,
          data: countdown,
          message: 'Countdown created successfully',
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('Create countdown error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create countdown',
        });
      }
    }),

  // Update countdown
  update: protectedProcedure
    .input(
      updateCountdownSchema.extend({
        id: z.string().min(1, 'Countdown ID is required'),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const { id, ...updateData } = input;
        const service = new CountdownService(ctx.db, verifyPassword);
        const countdown = await service.update(ctx.user.id, id, updateData);

        return {
          success: true,
          data: countdown,
          message: 'Countdown updated successfully',
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('Update countdown error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update countdown',
        });
      }
    }),

  // Complete countdown
  complete: protectedProcedure
    .input(
      completeCountdownSchema.extend({
        id: z.string().min(1, 'Countdown ID is required'),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Verify password
        const [user] = await ctx.db
          .select()
          .from(users)
          .where(eq(users.id, ctx.user.id));

        if (!user) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'User not found',
          });
        }

        const passwordValid = await verifyPassword(
          input.password,
          user.passwordHash
        );

        if (!passwordValid) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid password',
          });
        }

        const service = new CountdownService(ctx.db, verifyPassword);
        const countdown = await service.complete(ctx.user.id, input.id, input.password);

        // Award hero points via SPEC-HERO-001
        const heroPointsService = new HeroPointsService(ctx.db);
        const awardResult = await heroPointsService.awardCompletion(
          ctx.user.id,
          countdown.completedEarly,
          countdown.id,
          countdown.title
        );

        return {
          success: true,
          data: countdown,
          heroPoints: awardResult,
          message: 'Countdown completed successfully',
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('Complete countdown error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to complete countdown',
        });
      }
    }),

  // Delete (archive) countdown
  delete: protectedProcedure
    .input(z.object({
      id: z.string().min(1, 'Countdown ID is required'),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const service = new CountdownService(ctx.db, verifyPassword);
        const countdown = await service.delete(ctx.user.id, input.id);

        return {
          success: true,
          data: countdown,
          message: 'Countdown deleted successfully',
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('Delete countdown error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete countdown',
        });
      }
    }),

  // Pin countdown
  pin: protectedProcedure
    .input(z.object({
      id: z.string().min(1, 'Countdown ID is required'),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const service = new CountdownService(ctx.db, verifyPassword);
        const countdown = await service.pin(ctx.user.id, input.id);

        return {
          success: true,
          data: countdown,
          message: 'Countdown pinned successfully',
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('Pin countdown error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to pin countdown',
        });
      }
    }),

  // Unpin countdown
  unpin: protectedProcedure
    .input(z.object({
      id: z.string().min(1, 'Countdown ID is required'),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const service = new CountdownService(ctx.db, verifyPassword);
        const countdown = await service.unpin(ctx.user.id, input.id);

        return {
          success: true,
          data: countdown,
          message: 'Countdown unpinned successfully',
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('Unpin countdown error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to unpin countdown',
        });
      }
    }),

  // Get countdown stats
  stats: protectedProcedure.query(async ({ ctx }) => {
    try {
      const service = new CountdownService(ctx.db, verifyPassword);
      const stats = await service.getStats(ctx.user.id);

      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }

      console.error('Get stats error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch countdown stats',
      });
    }
  }),
});
