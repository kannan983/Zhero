# Zhero 🚀

> **"Countdown to your moment"**

A countdown timer app that turns your deadlines into exciting launch sequences. Every goal deserves a countdown.

---

## 📋 Project Overview

**Zhero** is a cross-platform countdown timer application where users can create tasks/events with deadlines and watch live countdowns tick away like a rocket launch sequence.

| Attribute | Details |
|-----------|---------|
| Platforms | Web (Next.js) + Mobile (React Native) |
| Hosting | Coolify (Self-hosted) |
| Model | Freemium (Free + Premium tiers) |
| Scale Target | 1M+ users |

---

## 🎯 Core Concept

```
User creates: "Finish Portfolio Project"
Deadline: November 15, 2026

Display:
┌─────────────────────────────────────────┐
│  🚀 FINISH PORTFOLIO PROJECT            │
│                                         │
│   365 : 04 : 37 : 52                   │
│   days  hrs  min  sec                   │
│                                         │
│   ████████████░░░░░░░░ 62% time left   │
└─────────────────────────────────────────┘
```

**Key Insight:** Countdown calculations happen CLIENT-SIDE. Server only stores the target timestamp. This allows real-time ticking without server load.

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                         CLIENTS                               │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐       │
│  │   Web App   │    │  iOS App    │    │ Android App │       │
│  │  (Next.js)  │    │   (React    │    │   (React    │       │
│  │             │    │   Native)   │    │   Native)   │       │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘       │
│         │                  │                  │               │
│         └──────────────────┼──────────────────┘               │
│                            │                                  │
│              Local countdown calculation                      │
│              (No server calls for ticking)                    │
└────────────────────────────┼─────────────────────────────────┘
                             │
                             ▼
┌────────────────────────────────────────────────────────────┐
│                     COOLIFY SERVER                          │
│  ┌─────────────────┐    ┌─────────────────┐                │
│  │   Next.js API   │    │   PostgreSQL    │                │
│  │   (Backend)     │◄──►│   Database      │                │
│  └─────────────────┘    └─────────────────┘                │
│                                                             │
│  ┌─────────────────┐    ┌─────────────────┐                │
│  │     Redis       │    │   S3/Minio      │                │
│  │  (Sessions/     │    │   (Assets)      │                │
│  │   Cache)        │    │                 │                │
│  └─────────────────┘    └─────────────────┘                │
└────────────────────────────────────────────────────────────┘
```

---

## ✨ Features

### MVP (Phase 1) - Free Tier

| Feature | Description |
|---------|-------------|
| 🔐 Authentication | Email/Password + Google OAuth |
| ➕ Create Countdown | Title, description, target date/time |
| ⏱️ Live Countdown | Real-time display (days, hours, min, sec) |
| 📱 Cross-platform Sync | Same account works on web & mobile |
| 🎨 Basic Themes | 3-4 countdown card styles |
| 🔔 Basic Notifications | Reminder when countdown ends |
| 📊 Progress Bar | Visual indicator of time remaining |
| 🗂️ Up to 5 Countdowns | Free tier limit |

### Premium Features (Phase 2)

| Feature | Description |
|---------|-------------|
| ♾️ Unlimited Countdowns | No limits |
| 🎨 Custom Themes | Upload backgrounds, custom colors |
| 🚀 Animations | Rocket launch, confetti, fireworks on completion |
| 🔔 Smart Reminders | 1 day, 1 week, 1 month before notifications |
| 📤 Share Countdowns | Public links, embed widgets |
| 👥 Collaborative | Shared countdowns with team/family |
| 📈 Analytics | Track completed goals, streaks |
| 🔁 Recurring Countdowns | Birthdays, anniversaries |
| 🏷️ Categories & Tags | Organize countdowns |
| 📱 Widgets | Home screen widgets (mobile) |

---

## 🛠️ Tech Stack

### Frontend - Web
```
Next.js 14+ (App Router)
├── TypeScript
├── Tailwind CSS
├── Framer Motion (animations)
├── Zustand (state management)
├── React Query (data fetching)
└── next-auth (authentication)
```

### Frontend - Mobile
```
React Native (Expo)
├── TypeScript
├── NativeWind (Tailwind for RN)
├── React Navigation
├── Zustand (state management)
├── Expo Notifications
└── AsyncStorage (local cache)
```

### Backend
```
Next.js API Routes
├── Prisma ORM
├── PostgreSQL (database)
├── Redis (sessions, rate limiting)
├── Resend (emails)
└── Stripe (payments - Phase 2)
```

### Infrastructure (Coolify)
```
Coolify Self-Hosted
├── Next.js App (Docker)
├── PostgreSQL (managed)
├── Redis (managed)
└── Minio/S3 (file storage)
```

---

## 📊 Database Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  password      String?   // null if OAuth
  avatar        String?
  provider      String?   // google, email
  
  // Subscription
  plan          Plan      @default(FREE)
  planExpiresAt DateTime?
  
  // Relations
  countdowns    Countdown[]
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model Countdown {
  id          String   @id @default(cuid())
  title       String
  description String?
  targetDate  DateTime // THE KEY FIELD - stored as UTC
  
  // Customization
  theme       String   @default("default")
  color       String   @default("#6366f1")
  icon        String?
  
  // Status
  isCompleted Boolean  @default(false)
  isArchived  Boolean  @default(false)
  isPinned    Boolean  @default(false)
  
  // Sharing (Premium)
  isPublic    Boolean  @default(false)
  shareSlug   String?  @unique
  
  // Relations
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Notifications
  reminders   Reminder[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([userId])
  @@index([targetDate])
}

model Reminder {
  id          String   @id @default(cuid())
  
  // When to remind (relative to target)
  remindAt    DateTime
  type        ReminderType
  
  // Status
  isSent      Boolean  @default(false)
  
  // Relations
  countdownId String
  countdown   Countdown @relation(fields: [countdownId], references: [id], onDelete: Cascade)
  
  @@index([remindAt, isSent])
}

enum Plan {
  FREE
  PREMIUM
}

enum ReminderType {
  ONE_HOUR
  ONE_DAY
  ONE_WEEK
  ONE_MONTH
  CUSTOM
}
```

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register     - Email registration
POST   /api/auth/login        - Email login
POST   /api/auth/google       - Google OAuth
POST   /api/auth/logout       - Logout
GET    /api/auth/me           - Get current user
```

### Countdowns
```
GET    /api/countdowns        - List user's countdowns
POST   /api/countdowns        - Create countdown
GET    /api/countdowns/:id    - Get single countdown
PATCH  /api/countdowns/:id    - Update countdown
DELETE /api/countdowns/:id    - Delete countdown
POST   /api/countdowns/:id/complete - Mark as complete
```

### Public/Sharing
```
GET    /api/public/:shareSlug - Get public countdown (no auth)
```

### Premium (Phase 2)
```
POST   /api/billing/checkout  - Create Stripe checkout
POST   /api/billing/webhook   - Stripe webhook
GET    /api/billing/portal    - Customer portal
```

---

## ⏱️ Countdown Logic (Client-Side)

```typescript
// utils/countdown.ts

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number; // total milliseconds
  isExpired: boolean;
  percentage: number; // time remaining percentage
}

export function calculateTimeLeft(targetDate: Date, createdAt: Date): TimeLeft {
  const now = new Date().getTime();
  const target = new Date(targetDate).getTime();
  const created = new Date(createdAt).getTime();
  
  const difference = target - now;
  const totalDuration = target - created;
  
  if (difference <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      total: 0,
      isExpired: true,
      percentage: 0,
    };
  }
  
  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    total: difference,
    isExpired: false,
    percentage: Math.round((difference / totalDuration) * 100),
  };
}

// React Hook
export function useCountdown(targetDate: Date, createdAt: Date) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(
    calculateTimeLeft(targetDate, createdAt)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate, createdAt));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, createdAt]);

  return timeLeft;
}
```

---

## 🎨 UI Components (MVP)

```
src/
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   └── GoogleButton.tsx
│   │
│   ├── countdown/
│   │   ├── CountdownCard.tsx      # Main countdown display
│   │   ├── CountdownTimer.tsx     # The ticking numbers
│   │   ├── CountdownProgress.tsx  # Progress bar
│   │   ├── CountdownForm.tsx      # Create/Edit form
│   │   └── CountdownList.tsx      # Grid of countdowns
│   │
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── MobileNav.tsx
│   │
│   └── ui/
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Modal.tsx
│       └── DatePicker.tsx
│
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   │
│   ├── (dashboard)/
│   │   ├── page.tsx              # Main dashboard
│   │   ├── countdown/[id]/page.tsx
│   │   └── settings/page.tsx
│   │
│   └── api/
│       ├── auth/[...nextauth]/route.ts
│       └── countdowns/route.ts
```

---

## 📱 Mobile-Specific Features

```typescript
// React Native specific

// Push Notifications (Expo)
import * as Notifications from 'expo-notifications';

async function scheduleReminder(countdown: Countdown) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "🚀 Countdown Alert!",
      body: `"${countdown.title}" is ending soon!`,
    },
    trigger: {
      date: new Date(countdown.targetDate),
    },
  });
}

// Home Screen Widget (Phase 2)
// Use react-native-widget-extension for iOS
// Use react-native-android-widget for Android
```

---

## 🚀 Deployment (Coolify)

### Docker Compose Structure
```yaml
# docker-compose.yml (for reference, Coolify manages this)

services:
  app:
    build: .
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/zhero
      - REDIS_URL=redis://redis:6379
      - NEXTAUTH_SECRET=your-secret
      - NEXTAUTH_URL=https://zhero.app
    depends_on:
      - db
      - redis

  db:
    image: postgres:15-alpine
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_DB=zhero
      - POSTGRES_USER=zhero
      - POSTGRES_PASSWORD=secure-password

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

### Coolify Setup Steps
1. Create new project in Coolify
2. Add PostgreSQL database
3. Add Redis instance
4. Deploy Next.js app from Git repo
5. Configure environment variables
6. Set up custom domain (zhero.app)
7. Enable SSL (automatic with Coolify)

---

## 📅 Development Roadmap

### Phase 1: MVP (4-6 weeks)
```
Week 1-2: Foundation
├── [ ] Project setup (Next.js + React Native)
├── [ ] Database schema & Prisma setup
├── [ ] Authentication (email + Google)
└── [ ] Basic UI components

Week 3-4: Core Features
├── [ ] Countdown CRUD operations
├── [ ] Live countdown timer component
├── [ ] Dashboard layout
└── [ ] Mobile app basics

Week 5-6: Polish & Deploy
├── [ ] Responsive design
├── [ ] Error handling
├── [ ] Coolify deployment
├── [ ] Basic notifications
└── [ ] Testing & bug fixes
```

### Phase 2: Premium (4-6 weeks)
```
├── [ ] Stripe integration
├── [ ] Premium themes & customization
├── [ ] Advanced animations
├── [ ] Public sharing & embeds
├── [ ] Mobile widgets
└── [ ] Analytics dashboard
```

### Phase 3: Growth (Ongoing)
```
├── [ ] Collaborative countdowns
├── [ ] API for third-party integrations
├── [ ] Browser extension
├── [ ] Apple Watch / Wear OS
└── [ ] AI-suggested deadlines
```

---

## 💰 Monetization Strategy

### Pricing (Suggested)
```
FREE TIER
├── Up to 5 countdowns
├── Basic themes
├── Web + Mobile access
└── Standard notifications

PREMIUM - $4.99/month or $39.99/year
├── Unlimited countdowns
├── Custom themes & backgrounds
├── Priority animations
├── Home screen widgets
├── Collaborative countdowns
├── Analytics & insights
├── No ads (if any in free)
└── Early access to features
```

---

## 🔒 Security Considerations

1. **Authentication**: Use NextAuth.js with proper session handling
2. **Rate Limiting**: Redis-based rate limiting on API routes
3. **Input Validation**: Zod schemas for all inputs
4. **SQL Injection**: Prisma ORM handles parameterized queries
5. **XSS Prevention**: React's built-in escaping + CSP headers
6. **CORS**: Strict origin policies

---

## 📈 Scaling for 1M+ Users

### Database
- PostgreSQL with connection pooling (PgBouncer)
- Read replicas for heavy read operations
- Proper indexing on `userId` and `targetDate`

### Caching Strategy
```
Redis Cache:
├── User sessions
├── Frequently accessed countdowns
└── Rate limiting counters

Client-side:
├── React Query caching
├── Service Worker for offline support
└── Local countdown calculation (NO SERVER CALLS)
```

### Performance Keys
1. **Client-side countdown calculation** = Zero server load for ticking
2. **Lazy loading** = Only load visible countdowns
3. **Pagination** = Don't fetch all countdowns at once
4. **CDN** = Static assets via Cloudflare/similar

---

## 🧪 Testing Strategy

```
Unit Tests: Vitest
├── Countdown calculation logic
├── Date/time utilities
└── Component rendering

Integration Tests: Playwright
├── Auth flows
├── CRUD operations
└── Mobile responsiveness

E2E Tests
├── Full user journey
└── Payment flows (Phase 2)
```

---

## 📝 Quick Start Commands

```bash
# Clone and setup
git clone https://github.com/yourusername/zhero.git
cd zhero

# Install dependencies
pnpm install

# Setup database
cp .env.example .env.local
pnpm prisma generate
pnpm prisma db push

# Run development
pnpm dev

# Mobile (in separate terminal)
cd mobile
pnpm start
```

---

## 🎯 Success Metrics

| Metric | Target (6 months) |
|--------|-------------------|
| Registered Users | 10,000+ |
| Daily Active Users | 2,000+ |
| Premium Conversion | 5-10% |
| App Store Rating | 4.5+ ⭐ |
| Uptime | 99.9% |

---

## 📚 Resources

- [Next.js Docs](https://nextjs.org/docs)
- [React Native Docs](https://reactnative.dev/)
- [Prisma Docs](https://www.prisma.io/docs)
- [Coolify Docs](https://coolify.io/docs)
- [Stripe Integration](https://stripe.com/docs)

---

**Built with ❤️ by Kannan**

*"Every second counts. Be the hero of your time."*
