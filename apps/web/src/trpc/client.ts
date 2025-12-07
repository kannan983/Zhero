'use client';

import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '@/server/trpc/routers';

// React Query-based tRPC client (supports both hooks and vanilla-style calls)
export const trpc = createTRPCReact<AppRouter>();
