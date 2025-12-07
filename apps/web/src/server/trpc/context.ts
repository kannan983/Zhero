import { FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch';
import { verifyAccessToken } from '@zhero/auth';
import { db } from '@zhero/database';

interface User {
  id: string;
  email: string;
  name: string | null;
}

export async function createContext(opts?: FetchCreateContextFnOptions) {
  const headers = opts?.req.headers;
  const authHeader = headers?.get('authorization');
  let user: User | null = null;

  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const payload = await verifyAccessToken(token);
      if (payload.userId) {
        // In a real app, fetch user from DB
        user = {
          id: payload.userId,
          email: '',
          name: null,
        };
      }
    } catch {
      // Invalid token, continue without user
    }
  }

  return {
    db,
    user,
    headers,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
