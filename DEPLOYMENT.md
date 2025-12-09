# Zhero Deployment Guide

Deploy Zhero to production using Coolify with GitHub webhook auto-deployment.

## Prerequisites

- Coolify instance running on your VPS
- PostgreSQL database (self-hosted or managed)
- Redis instance (for sessions and job queues)
- GitHub repository with your code

## Quick Start

### 1. Database Setup in Coolify

1. Go to Coolify dashboard
2. Click **+ New** > **Database** > **PostgreSQL**
3. Configure:
   - Name: `zhero-postgres`
   - Version: `16-alpine`
   - Database: `zhero`
   - Username: `postgres`
   - Password: Generate a strong password
4. Click **Deploy**
5. Copy the connection string (you'll need it later)

### 2. Redis Setup in Coolify

1. Go to Coolify dashboard
2. Click **+ New** > **Database** > **Redis**
3. Configure:
   - Name: `zhero-redis`
   - Version: `7-alpine`
4. Click **Deploy**
5. Copy the connection string

### 3. Create Application in Coolify

1. Go to Coolify dashboard
2. Click **+ New** > **Application**
3. Select **GitHub** as source
4. Connect your GitHub account (if not already connected)
5. Select your `Zhero` repository
6. Configure build settings:
   - **Build Pack**: Dockerfile
   - **Dockerfile Location**: `Dockerfile` (root)
   - **Branch**: `main` (or your production branch)

### 4. Configure Environment Variables

In Coolify application settings, add these environment variables:

```bash
# Database (use Coolify's internal network URL)
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@zhero-postgres:5432/zhero

# Redis (use Coolify's internal network URL)
REDIS_URL=redis://zhero-redis:6379

# Authentication (generate with: openssl rand -base64 48)
JWT_SECRET=your-super-secret-jwt-key-at-least-32-characters-long
JWT_REFRESH_SECRET=your-super-secret-refresh-key-at-least-32-characters-long

# Web Push (optional, generate with: npx web-push generate-vapid-keys)
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
NEXT_PUBLIC_VAPID_PUBLIC_KEY=

# Admin Access (optional)
ADMIN_IP_WHITELIST=

# Payments (optional)
LEMONSQUEEZY_WEBHOOK_SECRET=

# Application
NODE_ENV=production
PORT=3000
NEXT_TELEMETRY_DISABLED=1
```

### 5. Configure Networking

1. In Coolify application settings, go to **Network**
2. Add domain: `yourdomain.com`
3. Enable **SSL/TLS** (Coolify handles Let's Encrypt automatically)
4. Set port: `3000`

### 6. Enable GitHub Webhook (Auto-Deploy)

1. In Coolify application settings, go to **Webhooks**
2. Copy the webhook URL
3. Go to your GitHub repository > **Settings** > **Webhooks**
4. Click **Add webhook**
5. Configure:
   - **Payload URL**: Paste Coolify webhook URL
   - **Content type**: `application/json`
   - **Secret**: Copy from Coolify (if required)
   - **Events**: Select "Just the push event"
6. Click **Add webhook**

Now every push to your configured branch will trigger automatic deployment!

### 7. Run Database Migrations

After first deployment, run migrations:

**Option A: Via Coolify Terminal**
1. Go to your application in Coolify
2. Click **Terminal** or **Execute Command**
3. Run: `pnpm db:push`

**Option B: Via Docker exec**
```bash
docker exec -it zhero-web pnpm db:push
```

## Troubleshooting

### Build Failures

**"pnpm-lock.yaml not found"**
- Ensure `pnpm-lock.yaml` is committed to your repository
- Run `pnpm install` locally and commit the lockfile

**"Cannot find module"**
- Check that all workspace packages are correctly referenced
- Verify `pnpm-workspace.yaml` is in the root

### Database Connection Issues

**"Connection refused"**
- Verify PostgreSQL container is running in Coolify
- Check the internal network name matches your DATABASE_URL
- Ensure both services are on the same Coolify network

### Environment Variables

**"JWT_SECRET not set"**
- All required environment variables must be set in Coolify
- Use the Coolify UI to add environment variables (not a .env file)

## Generating Secrets

### JWT Secrets
```bash
# Generate secure JWT secrets
openssl rand -base64 48
# Run twice - once for JWT_SECRET, once for JWT_REFRESH_SECRET
```

### VAPID Keys (for Web Push)
```bash
# Install web-push globally
npm install -g web-push

# Generate VAPID keys
web-push generate-vapid-keys
```

## Monitoring & Logs

### View Logs in Coolify
1. Go to your application
2. Click **Logs** tab
3. View real-time logs or download historical logs

### Health Check
The application exposes a health endpoint at `/api/health` (if configured).

## Backup Strategy

### Database Backups
1. In Coolify, go to your PostgreSQL database
2. Enable **Scheduled Backups**
3. Configure frequency and retention

### Manual Backup
```bash
docker exec zhero-postgres pg_dump -U postgres zhero > backup.sql
```

## Updating the Application

With GitHub webhooks configured:
1. Push changes to your production branch
2. Coolify automatically rebuilds and deploys
3. Zero-downtime deployment with rolling updates

## Architecture Overview

```
                    ┌─────────────────┐
                    │   Cloudflare    │ (optional)
                    │   (CDN/DNS)     │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │     Coolify     │
                    │   (Reverse      │
                    │    Proxy)       │
                    └────────┬────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
┌────────▼────────┐ ┌────────▼────────┐ ┌────────▼────────┐
│   Zhero Web     │ │   PostgreSQL    │ │     Redis       │
│   (Next.js)     │ │   (Database)    │ │   (Sessions)    │
│   Port 3000     │ │   Port 5432     │ │   Port 6379     │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

## Security Checklist

- [ ] Strong JWT secrets (32+ characters)
- [ ] PostgreSQL password not default
- [ ] SSL/TLS enabled for domain
- [ ] Environment variables not exposed in logs
- [ ] ADMIN_IP_WHITELIST configured (if using admin features)
- [ ] Regular backups enabled
- [ ] Dependencies updated regularly
