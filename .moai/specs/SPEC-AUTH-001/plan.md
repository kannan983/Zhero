# SPEC-AUTH-001: Implementation Plan

## Overview

Implementation plan for Zhero Authentication System using Next.js 14+, Drizzle ORM, tRPC, and Redis.

## Technology Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Framework | Next.js | 14.2+ |
| API | tRPC | 11.x |
| ORM | Drizzle | 0.33+ |
| Database | PostgreSQL | 15+ |
| Session Store | Redis | 7+ |
| Email | Resend | 3.x |
| Validation | Zod | 3.x |
| Password Hashing | bcryptjs | 2.4.x |
| JWT | jose | 5.x |

## Implementation Phases

### Phase 1: Database Schema & Setup

**Duration**: Day 1

**Tasks**:
1. Create Drizzle schema for `users` table
2. Create Drizzle schema for `sessions` table
3. Create Drizzle schema for `verification_tokens` table
4. Generate and run migrations
5. Set up Redis connection

**Files to Create**:
```
packages/database/
├── src/
│   ├── schema/
│   │   ├── users.ts
│   │   ├── sessions.ts
│   │   └── verification-tokens.ts
│   ├── index.ts
│   └── client.ts
├── drizzle.config.ts
└── package.json
```

**Drizzle Schema Example**:
```typescript
// packages/database/src/schema/users.ts
import { pgTable, text, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';

export const userStatusEnum = pgEnum('user_status', [
  'pending_verification',
  'active',
  'suspended'
]);

export const planEnum = pgEnum('plan', ['FREE', 'PREMIUM']);

export const users = pgTable('users', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  email: text('email').notNull().unique(),
  name: text('name'),
  passwordHash: text('password_hash').notNull(),
  status: userStatusEnum('status').default('pending_verification').notNull(),
  plan: planEnum('plan').default('FREE').notNull(),
  planExpiresAt: timestamp('plan_expires_at'),
  heroPoints: integer('hero_points').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
```

---

### Phase 2: Core Auth Logic

**Duration**: Day 2-3

**Tasks**:
1. Implement password hashing utilities
2. Implement JWT token generation/validation
3. Implement Redis session management
4. Create auth service layer

**Files to Create**:
```
packages/auth/
├── src/
│   ├── lib/
│   │   ├── password.ts      # bcrypt hash/verify
│   │   ├── jwt.ts           # JWT sign/verify
│   │   └── session.ts       # Redis session management
│   ├── services/
│   │   ├── register.ts
│   │   ├── login.ts
│   │   ├── logout.ts
│   │   └── verify-email.ts
│   └── index.ts
└── package.json
```

**Password Utility**:
```typescript
// packages/auth/src/lib/password.ts
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

**JWT Utility**:
```typescript
// packages/auth/src/lib/jwt.ts
import { SignJWT, jwtVerify } from 'jose';

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

export async function generateAccessToken(userId: string): Promise<string> {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_EXPIRY)
    .sign(secret);
}

export async function generateRefreshToken(userId: string): Promise<string> {
  const secret = new TextEncoder().encode(process.env.JWT_REFRESH_SECRET);
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(REFRESH_TOKEN_EXPIRY)
    .sign(secret);
}

export async function verifyAccessToken(token: string) {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  const { payload } = await jwtVerify(token, secret);
  return payload;
}
```

---

### Phase 3: tRPC Router Implementation

**Duration**: Day 3-4

**Tasks**:
1. Create auth tRPC router
2. Implement registration procedure
3. Implement login procedure
4. Implement logout procedure
5. Implement email verification procedures
6. Implement password reset procedures

**Files to Create**:
```
apps/web/src/server/
├── trpc/
│   ├── routers/
│   │   └── auth.ts
│   ├── context.ts
│   └── trpc.ts
└── api/
    └── trpc/
        └── [trpc]/route.ts
```

**Auth Router Example**:
```typescript
// apps/web/src/server/trpc/routers/auth.ts
import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string()
    .min(8)
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[a-z]/, 'Must contain lowercase')
    .regex(/[0-9]/, 'Must contain number'),
  name: z.string().optional(),
});

export const authRouter = router({
  register: publicProcedure
    .input(registerSchema)
    .mutation(async ({ input, ctx }) => {
      // Implementation
    }),

  login: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      // Implementation
    }),

  logout: protectedProcedure
    .mutation(async ({ ctx }) => {
      // Implementation
    }),

  me: protectedProcedure
    .query(async ({ ctx }) => {
      return ctx.user;
    }),
});
```

---

### Phase 4: Email Service Integration

**Duration**: Day 4

**Tasks**:
1. Set up Resend client
2. Create email templates (verification, password reset)
3. Implement email sending service
4. Add retry logic for failed sends

**Files to Create**:
```
packages/email/
├── src/
│   ├── client.ts
│   ├── templates/
│   │   ├── verification.tsx
│   │   └── password-reset.tsx
│   └── send.ts
└── package.json
```

**Email Template Example**:
```typescript
// packages/email/src/templates/verification.tsx
import { Html, Button, Text } from '@react-email/components';

interface VerificationEmailProps {
  verificationUrl: string;
  userName?: string;
}

export function VerificationEmail({ verificationUrl, userName }: VerificationEmailProps) {
  return (
    <Html>
      <Text>Hi {userName || 'there'},</Text>
      <Text>Welcome to Zhero! Please verify your email to start your countdown journey.</Text>
      <Button href={verificationUrl}>
        Verify Email
      </Button>
      <Text>This link expires in 24 hours.</Text>
    </Html>
  );
}
```

---

### Phase 5: Frontend Components

**Duration**: Day 5-6

**Tasks**:
1. Create registration form component
2. Create login form component
3. Create email verification page
4. Create password reset flow pages
5. Implement form validation with Zod + React Hook Form
6. Add loading states and error handling

**Files to Create**:
```
apps/web/src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── verify-email/page.tsx
│   │   └── reset-password/page.tsx
│   └── layout.tsx
├── components/
│   └── auth/
│       ├── login-form.tsx
│       ├── register-form.tsx
│       └── auth-layout.tsx
└── hooks/
    └── use-auth.ts
```

---

### Phase 6: Middleware & Protection

**Duration**: Day 6

**Tasks**:
1. Create Next.js middleware for route protection
2. Implement tRPC context with auth
3. Add CSRF protection
4. Set up rate limiting

**Files to Create**:
```
apps/web/src/
├── middleware.ts
└── server/
    └── trpc/
        └── middleware/
            ├── auth.ts
            └── rate-limit.ts
```

**Middleware Example**:
```typescript
// apps/web/src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const publicPaths = ['/login', '/register', '/verify-email', '/reset-password'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (publicPaths.some(path => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // Check for auth token
  const token = request.cookies.get('access_token')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

---

### Phase 7: Testing

**Duration**: Day 7

**Tasks**:
1. Unit tests for password utilities
2. Unit tests for JWT utilities
3. Integration tests for auth endpoints
4. E2E tests for registration and login flows

**Test Files**:
```
packages/auth/src/__tests__/
├── password.test.ts
├── jwt.test.ts
└── services/
    ├── register.test.ts
    └── login.test.ts

apps/web/e2e/
├── auth/
│   ├── register.spec.ts
│   └── login.spec.ts
```

---

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/zhero

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-key-min-32-chars
JWT_REFRESH_SECRET=another-super-secret-key-min-32-chars

# Email (Resend)
RESEND_API_KEY=re_xxxxxxxxxxxx
EMAIL_FROM=noreply@zhero.app

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Email delivery failures | High | Retry queue, fallback provider |
| Redis downtime | Medium | Fallback to DB sessions |
| JWT secret compromise | Critical | Key rotation, short expiry |
| Rate limit bypass | Medium | IP + fingerprint combination |

---

## Definition of Done

- [ ] All database migrations applied
- [ ] All API endpoints functional
- [ ] Email verification working
- [ ] Session management working
- [ ] Rate limiting in place
- [ ] Unit tests passing (>80% coverage)
- [ ] E2E tests for critical paths
- [ ] Security review completed
- [ ] Documentation updated
