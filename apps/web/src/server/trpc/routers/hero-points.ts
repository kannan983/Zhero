import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { HeroPointsService } from '@zhero/hero-points';
import { createTRPCRouter, protectedProcedure } from '../trpc';

export const heroPointsRouter = createTRPCRouter({
  // Get current total hero points
  total: protectedProcedure.query(async ({ ctx }) => {
    try {
      const service = new HeroPointsService(ctx.db);
      const total = await service.getTotal(ctx.user.id);

      return {
        success: true,
        data: total,
      };
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }

      console.error('Get hero points total error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch hero points total',
      });
    }
  }),

  // Get paginated hero points history
  history: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const service = new HeroPointsService(ctx.db);
        const result = await service.getHistory(ctx.user.id, {
          limit: input.limit,
          offset: input.offset,
        });

        return {
          success: true,
          data: result,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        console.error('Get hero points history error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch hero points history',
        });
      }
    }),

  // Get streak information
  streak: protectedProcedure.query(async ({ ctx }) => {
    try {
      const service = new HeroPointsService(ctx.db);
      const streakInfo = await service.getStreakInfo(ctx.user.id);

      return {
        success: true,
        data: streakInfo,
      };
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }

      console.error('Get streak info error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch streak information',
      });
    }
  }),
});
