import { createTRPCRouter } from '../trpc';
import { authRouter } from './auth';
import { countdownRouter } from './countdown';
import { heroPointsRouter } from './hero-points';
import { adminRouter } from './admin';
import { notificationsRouter } from './notifications';

export const appRouter = createTRPCRouter({
  auth: authRouter,
  countdown: countdownRouter,
  heroPoints: heroPointsRouter,
  admin: adminRouter,
  notifications: notificationsRouter,
});

export type AppRouter = typeof appRouter;
