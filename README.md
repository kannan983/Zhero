# Zhero - Countdown Timer Application

A countdown timer app that turns your deadlines into exciting launch sequences. Every goal deserves a countdown.

## Technology Stack

- **Frontend**: Next.js 14+ (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, tRPC
- **ORM**: Drizzle ORM
- **Database**: PostgreSQL
- **Session Store**: Redis
- **Email**: Resend
- **Authentication**: JWT + Redis sessions
- **Package Manager**: pnpm

## Project Structure

```
zhero/
├── apps/
│   └── web/                  # Next.js web application
│       ├── src/
│       │   ├── app/          # Next.js App Router pages
│       │   ├── components/   # React components
│       │   ├── server/       # Server-side code (tRPC, DB)
│       │   ├── trpc/         # tRPC client
│       │   └── lib/          # Utilities
│       └── package.json
├── packages/
│   ├── database/             # Drizzle schema and database client
│   │   ├── src/
│   │   │   ├── schema/       # Database tables
│   │   │   └── client.ts     # Drizzle client
│   │   └── package.json
│   ├── auth/                 # Authentication utilities
│   │   ├── src/
│   │   │   ├── lib/          # Password, JWT, session management
│   │   │   └── __tests__/    # Unit tests
│   │   └── package.json
│   └── email/                # Email service (Resend)
│       └── package.json
├── package.json              # Root workspace config
└── pnpm-workspace.yaml       # pnpm workspace definition
```

## Getting Started

### Prerequisites

- Node.js >= 18
- pnpm >= 8
- PostgreSQL 15+
- Redis 7+

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd zhero
```

2. Install dependencies:
```bash
pnpm install
```

3. Create `.env.local` from `.env.example`:
```bash
cp .env.example .env.local
```

4. Update `.env.local` with your configuration:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/zhero
REDIS_URL=redis://localhost:6379
JWT_SECRET=<generate-with-openssl-rand-base64-32>
JWT_REFRESH_SECRET=<generate-with-openssl-rand-base64-32>
```

5. Set up the database:
```bash
pnpm db:push
```

6. Start the development server:
```bash
pnpm dev
```

The application will be available at `http://localhost:3000`.

## Key Features Implemented

### Authentication System (SPEC-AUTH-001)

#### Completed:
- User registration with email/password
- Email verification flow
- User login with JWT tokens
- Password reset via email
- Session management with Redis
- Rate limiting (5 failed attempts per 15 minutes)
- Role-based access control

#### Components:
- **Password Management**: bcrypt hashing (cost factor 12)
- **JWT Tokens**: Access token (15m) + Refresh token (7 days)
- **Session Storage**: Redis for web client sessions
- **Token Generation**: Secure random tokens (32 bytes, base64url)

### Database Schema

```sql
-- Users table
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  status enum('pending_verification', 'active', 'suspended'),
  email_verified BOOLEAN DEFAULT false,
  hero_points INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Sessions table (Redis-backed)
-- Verification tokens table
-- Login attempts table (for rate limiting)
```

### API Endpoints (tRPC)

**Authentication**:
- `auth.register` - Create new account
- `auth.login` - Login with credentials
- `auth.logout` - Logout and invalidate session
- `auth.verifyEmail` - Verify email with token
- `auth.resendVerification` - Resend verification email
- `auth.requestPasswordReset` - Request password reset
- `auth.resetPassword` - Reset password with token
- `auth.refresh` - Refresh JWT tokens
- `auth.me` - Get current user

## Testing

### Unit Tests

Test auth utilities:
```bash
pnpm --filter @zhero/auth test
```

Tests cover:
- Password hashing and verification
- JWT token generation and validation
- Token generation utilities

### Integration Tests

Test auth router and database:
```bash
pnpm --filter @zhero/web test
```

## Development

### Running Tests

Watch mode:
```bash
pnpm test:watch
```

Coverage:
```bash
pnpm test -- --coverage
```

### Database

Generate migrations:
```bash
pnpm db:migrate
```

Open Drizzle Studio:
```bash
pnpm db:studio
```

### Linting

```bash
pnpm lint
```

## Security Considerations

1. **Passwords**: Bcrypt with cost factor 12 (minimum OWASP standard)
2. **JWT**: HS256 signing with environment-based secrets
3. **Rate Limiting**: Redis-backed, IP + email combination
4. **Token Expiry**: Access tokens short-lived (15m), refresh tokens rotated
5. **Email Verification**: Required before login
6. **HTTPS Only**: Production deployment enforces HTTPS

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/zhero

# Redis
REDIS_URL=redis://localhost:6379

# JWT Secrets (min 32 characters)
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-key-here

# Email
RESEND_API_KEY=re_xxxx
RESEND_FROM_EMAIL=noreply@zhero.app

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

## File Descriptions

### Core Authentication Files

**packages/auth/src/lib/**:
- `password.ts` - Password hashing and validation
- `jwt.ts` - JWT token generation and verification
- `session.ts` - Redis session management
- `token.ts` - Secure token generation

**apps/web/src/server/trpc/**:
- `context.ts` - tRPC request context with auth
- `trpc.ts` - tRPC instance and middleware
- `schemas.ts` - Zod validation schemas
- `routers/auth.ts` - Authentication procedures

**apps/web/src/components/auth/**:
- `login-form.tsx` - Login form component
- `register-form.tsx` - Registration form component

**apps/web/src/app/**:
- `(auth)/login/page.tsx` - Login page
- `(auth)/register/page.tsx` - Registration page
- `(auth)/verify-email/page.tsx` - Email verification page
- `dashboard/page.tsx` - Protected dashboard

## Next Steps

### Phase 2: Countdown Features
- Create countdown CRUD operations
- Live countdown timer component
- Countdown scheduling and notifications

### Phase 3: Premium Features
- Stripe payment integration
- Custom themes
- Advanced animations
- Public sharing

### Phase 4: Mobile App
- React Native with Expo
- Cross-platform authentication
- Push notifications
- Home screen widgets

## Deployment

### Coolify Deployment

1. Create project in Coolify
2. Add PostgreSQL database
3. Add Redis instance
4. Deploy Next.js app from Git
5. Configure environment variables
6. Set custom domain and SSL

### Production Checklist

- [ ] Database backups configured
- [ ] Redis persistence enabled
- [ ] HTTPS enforced
- [ ] Rate limiting adjusted
- [ ] Email verified with Resend
- [ ] Error monitoring setup (Sentry)
- [ ] Performance monitoring setup
- [ ] Uptime monitoring setup

## Testing Credentials

For development/testing:
- Email: `test@example.com`
- Password: `TestPassword123`

## Contributing

1. Create a feature branch
2. Follow TDD (Red-Green-Refactor)
3. Ensure tests pass: `pnpm test`
4. Ensure linting passes: `pnpm lint`
5. Submit PR with description

## License

Proprietary - All rights reserved

## Support

For issues and questions, contact the team or create an issue in the repository.

---

**Built with ❤️ using SPEC-First TDD Development**

*Every second counts. Be the hero of your time.*
