# SPEC-AUTH-001: Authentication System

---
id: SPEC-AUTH-001
version: 1.0.0
status: draft
created: 2024-12-06
updated: 2024-12-06
author: Alfred SuperAgent
priority: P0
---

## HISTORY

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2024-12-06 | Alfred SuperAgent | Initial specification |

---

## Overview

This specification defines the authentication system for Zhero, a countdown timer application. The system supports email/password authentication with mandatory email verification and a hybrid session management approach (JWT for API + Redis sessions for web).

## Context

Zhero requires a secure, user-friendly authentication system that:
- Allows users to register and login with email/password
- Enforces email verification before app access
- Supports cross-platform authentication (web + mobile)
- Maintains secure sessions with proper token management

## Dependencies

- **SPEC-COUNTDOWN-001**: User authentication required before countdown creation
- **SPEC-HERO-001**: User identity required for Hero Points tracking
- **External**: Resend (email delivery), Redis (session storage)

---

## Functional Requirements

### FR-1: User Registration (MUST)

**FR-1.1**: The system SHALL provide a registration form with email and password fields.

**FR-1.2**: The system SHALL validate email format using RFC 5322 standard.

**FR-1.3**: The system SHALL enforce password requirements:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number

**FR-1.4**: The system SHALL hash passwords using bcrypt with cost factor 12.

**FR-1.5**: The system SHALL create a user record with status "pending_verification" upon successful registration.

**FR-1.6**: WHEN a user submits valid registration data, the system SHALL send a verification email within 30 seconds.

### FR-2: Email Verification (MUST)

**FR-2.1**: The system SHALL generate a unique verification token (UUID v4) valid for 24 hours.

**FR-2.2**: The system SHALL send verification emails via Resend with a clickable verification link.

**FR-2.3**: WHEN user clicks verification link with valid token, the system SHALL:
- Update user status to "active"
- Invalidate the verification token
- Redirect to login page with success message

**FR-2.4**: IF verification token is expired or invalid, THEN the system SHALL display error and offer to resend verification email.

**FR-2.5**: The system SHALL allow resending verification email with a new token (max 3 per hour).

### FR-3: User Login (MUST)

**FR-3.1**: The system SHALL provide a login form with email and password fields.

**FR-3.2**: WHEN user submits valid credentials for a verified account, the system SHALL:
- Generate JWT access token (15 minutes expiry)
- Generate JWT refresh token (7 days expiry)
- Create Redis session for web clients
- Return tokens and redirect to dashboard

**FR-3.3**: IF user attempts login with unverified email, THEN the system SHALL block login and prompt to verify email.

**FR-3.4**: IF credentials are invalid, THEN the system SHALL return generic error "Invalid email or password" (prevent enumeration).

**FR-3.5**: The system SHALL implement rate limiting: 5 failed attempts per email per 15 minutes.

### FR-4: Session Management (MUST)

**FR-4.1**: WHILE user has valid session, the system SHALL:
- Validate JWT on each API request
- Auto-refresh access token when within 5 minutes of expiry
- Maintain session state in Redis for web clients

**FR-4.2**: The system SHALL support concurrent sessions across devices.

**FR-4.3**: WHEN user logs out, the system SHALL:
- Invalidate current refresh token
- Clear Redis session
- Clear client-side tokens

**FR-4.4**: The system SHALL provide "logout all devices" functionality.

### FR-5: Password Reset (SHOULD)

**FR-5.1**: The system SHALL provide "Forgot Password" flow via email.

**FR-5.2**: WHEN user requests password reset, the system SHALL:
- Generate reset token (valid 1 hour)
- Send email with reset link
- Rate limit to 3 requests per hour

**FR-5.3**: WHEN user submits valid reset token with new password, the system SHALL:
- Update password hash
- Invalidate all existing sessions
- Redirect to login

---

## Non-Functional Requirements

### NFR-1: Security (MUST)

**NFR-1.1**: All authentication endpoints SHALL use HTTPS only.

**NFR-1.2**: JWT tokens SHALL be signed with RS256 algorithm.

**NFR-1.3**: Sensitive data SHALL never be logged (passwords, tokens).

**NFR-1.4**: The system SHALL implement CSRF protection for web forms.

**NFR-1.5**: HTTP-only, Secure, SameSite=Strict cookies for refresh tokens.

### NFR-2: Performance (SHOULD)

**NFR-2.1**: Login response time SHOULD be under 500ms (p95).

**NFR-2.2**: Token validation SHOULD be under 50ms (p95).

**NFR-2.3**: Redis session lookup SHOULD be under 10ms (p95).

### NFR-3: Availability (SHOULD)

**NFR-3.1**: Authentication service SHOULD achieve 99.9% uptime.

**NFR-3.2**: Session storage (Redis) SHOULD have automatic failover.

---

## Interface Requirements

### API Endpoints

```
POST /api/auth/register
  Request: { email: string, password: string, name?: string }
  Response: { success: boolean, message: string }

POST /api/auth/login
  Request: { email: string, password: string }
  Response: { accessToken: string, refreshToken: string, user: User }

POST /api/auth/logout
  Headers: Authorization: Bearer <token>
  Response: { success: boolean }

POST /api/auth/refresh
  Request: { refreshToken: string }
  Response: { accessToken: string, refreshToken: string }

POST /api/auth/verify-email
  Request: { token: string }
  Response: { success: boolean, message: string }

POST /api/auth/resend-verification
  Request: { email: string }
  Response: { success: boolean, message: string }

POST /api/auth/forgot-password
  Request: { email: string }
  Response: { success: boolean, message: string }

POST /api/auth/reset-password
  Request: { token: string, password: string }
  Response: { success: boolean, message: string }

GET /api/auth/me
  Headers: Authorization: Bearer <token>
  Response: { user: User }
```

### Data Models

```typescript
interface User {
  id: string;          // cuid
  email: string;
  name: string | null;
  passwordHash: string;
  status: 'pending_verification' | 'active' | 'suspended';
  plan: 'FREE' | 'PREMIUM';
  planExpiresAt: Date | null;
  heroPoints: number;
  createdAt: Date;
  updatedAt: Date;
}

interface Session {
  id: string;
  userId: string;
  refreshToken: string;
  expiresAt: Date;
  deviceInfo: string;
  createdAt: Date;
}

interface VerificationToken {
  id: string;
  userId: string;
  token: string;
  type: 'email_verification' | 'password_reset';
  expiresAt: Date;
  usedAt: Date | null;
}
```

---

## Design Constraints

### DC-1: Technology Stack (MUST)

- **Framework**: Next.js 14+ with App Router
- **ORM**: Drizzle ORM
- **Database**: PostgreSQL
- **Session Store**: Redis
- **Email**: Resend
- **API Layer**: tRPC

### DC-2: Architecture Constraints (MUST)

- Hybrid auth: JWT for API (mobile), Redis sessions for web
- Stateless API validation via JWT signature verification
- Refresh token rotation on each refresh

### DC-3: Compliance (SHOULD)

- GDPR-compliant data handling for EU users
- Password storage per OWASP guidelines

---

## Acceptance Criteria

### AC-1: Registration Flow

**GIVEN** a new user on the registration page
**WHEN** they submit valid email and password meeting requirements
**THEN** account is created with "pending_verification" status
**AND** verification email is sent within 30 seconds
**AND** user sees "Check your email" confirmation message

### AC-2: Email Verification

**GIVEN** a user with pending verification
**WHEN** they click the verification link within 24 hours
**THEN** their account status becomes "active"
**AND** they are redirected to login with success message
**AND** they can now access the application

### AC-3: Login Success

**GIVEN** a verified user with valid credentials
**WHEN** they submit login form
**THEN** they receive JWT tokens
**AND** session is created in Redis
**AND** they are redirected to dashboard

### AC-4: Login Blocked (Unverified)

**GIVEN** a user with unverified email
**WHEN** they attempt to login with correct credentials
**THEN** login is blocked
**AND** they see message to verify email first
**AND** option to resend verification is shown

### AC-5: Rate Limiting

**GIVEN** an attacker attempting brute force
**WHEN** they submit 5 failed login attempts for same email in 15 minutes
**THEN** further attempts are blocked
**AND** user sees "Too many attempts, try again later" message

---

## Out of Scope

- Social OAuth providers (Google, Apple) - Phase 2
- Multi-factor authentication (2FA) - Phase 2
- Magic link passwordless login - Phase 2
- Account deletion/data export - Phase 2

---

## References

- [OWASP Authentication Cheatsheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [JWT Best Practices](https://auth0.com/blog/jwt-handbook/)
- [Resend Documentation](https://resend.com/docs)
