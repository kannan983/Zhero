# Countdown Feature - Quick Start Guide

## Overview

The Countdown feature allows users to create, manage, and track countdowns to important events. Each countdown displays a real-time counter and can be customized with colors and icons.

## Key Features

- Create countdowns with title, description, target date
- Customize with colors and emojis/icons
- Pin one countdown for priority visibility
- Track early completion (completed before target date)
- Free tier: Max 5 active countdowns
- Premium tier: Unlimited countdowns
- Password verification for completion
- Soft delete (archive) functionality

## API Usage

### Create a Countdown

```typescript
const result = await trpc.countdown.create.mutate({
  title: "My Birthday",
  description: "Birthday celebration",
  targetDate: new Date("2025-12-25"),
  color: "#6366f1",
  icon: "🎉"
});
```

### List Countdowns

```typescript
// Active countdowns only
const countdowns = await trpc.countdown.list.query({
  includeArchived: false,
  includeCompleted: true,
  sort: "targetDate",
  order: "asc"
});
```

### Get Single Countdown

```typescript
const countdown = await trpc.countdown.get.query({
  id: "countdown-id"
});
```

### Update Countdown

```typescript
const updated = await trpc.countdown.update.mutate({
  id: "countdown-id",
  title: "Updated Title",
  color: "#ec4899"
});
```

### Complete Countdown

```typescript
// Requires password verification
const completed = await trpc.countdown.complete.mutate({
  id: "countdown-id",
  password: "user-password"
});
```

### Pin Countdown

```typescript
// Automatically unpins any other pinned countdown
const pinned = await trpc.countdown.pin.mutate({
  id: "countdown-id"
});
```

### Delete/Archive Countdown

```typescript
const deleted = await trpc.countdown.delete.mutate({
  id: "countdown-id"
});
```

### Get Statistics

```typescript
const stats = await trpc.countdown.stats.query();
// Returns: { activeCount, completedCount, archivedCount, pinnedCount }
```

## Using Components

### Countdown List

```typescript
import { CountdownList } from '@/components/countdown';

<CountdownList
  countdowns={countdowns}
  onComplete={async (id) => {
    // Handle completion with password
  }}
  onPin={async (id) => {
    await trpc.countdown.pin.mutate({ id });
  }}
  showCompleted={true}
/>
```

### Countdown Form

```typescript
import { CountdownForm } from '@/components/countdown';

<CountdownForm
  onSubmit={async (data) => {
    await trpc.countdown.create.mutate(data);
  }}
  isLoading={isLoading}
  error={error}
/>
```

### Countdown Card

```typescript
import { CountdownCard } from '@/components/countdown';

<CountdownCard
  countdown={countdown}
  onComplete={() => {}}
  onPin={() => {}}
  onDelete={() => {}}
/>
```

## Validation Rules

### Title
- Required
- 1-255 characters

### Description
- Optional
- Max 1000 characters

### Target Date
- Required
- Must be in future
- Minimum 1 minute from now
- ISO 8601 format

### Color
- Optional (defaults to #6366f1)
- Hex format (#RRGGBB)
- 8 preset colors available

### Icon
- Optional
- Any emoji or Unicode character
- 12 preset emojis provided

## Business Rules

1. **Free Tier Limit**: Free users can have max 5 active countdowns
2. **Single Pin**: Only one countdown can be pinned at a time
3. **Completed Immutability**: Cannot change target date of completed countdown
4. **Password Protection**: Completion requires user password verification
5. **Early Completion**: Tracks if completed before or after target date
6. **User Isolation**: Users can only access their own countdowns

## Error Handling

Common error codes:

```typescript
// User not authenticated
code: 'UNAUTHORIZED'

// Countdown doesn't exist or not owned by user
code: 'NOT_FOUND'

// Free tier limit exceeded
code: 'FORBIDDEN'
// message: 'Free tier limited to 5 active countdowns'

// Invalid target date
code: 'BAD_REQUEST'
// message: 'Target date must be at least 1 minute in the future'

// Invalid password for completion
code: 'UNAUTHORIZED'
// message: 'Invalid password'
```

## Frontend Integration Example

```typescript
'use client';

import { useState } from 'react';
import { CountdownForm, CountdownList } from '@/components/countdown';
import { trpc } from '@/trpc/client';

export default function CountdownsPage() {
  const countdownsQuery = trpc.countdown.list.useQuery({
    includeArchived: false
  });

  const createMutation = trpc.countdown.create.useMutation({
    onSuccess: () => {
      // Refetch list
      countdownsQuery.refetch();
    }
  });

  const completeMutation = trpc.countdown.complete.useMutation({
    onSuccess: () => {
      countdownsQuery.refetch();
    }
  });

  return (
    <div className="space-y-8">
      <section>
        <h2>Create New Countdown</h2>
        <CountdownForm
          onSubmit={createMutation.mutate}
          isLoading={createMutation.isPending}
          error={createMutation.error?.message}
        />
      </section>

      <section>
        <h2>My Countdowns</h2>
        <CountdownList
          countdowns={countdownsQuery.data || []}
          isLoading={countdownsQuery.isLoading}
          onComplete={(id) => {
            // Show password dialog
            const password = prompt('Enter password to complete:');
            if (password) {
              completeMutation.mutate({ id, password });
            }
          }}
        />
      </section>
    </div>
  );
}
```

## Database Schema

```sql
CREATE TABLE countdowns (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  target_date TIMESTAMP WITH TIME ZONE NOT NULL,
  color TEXT NOT NULL DEFAULT '#6366f1',
  icon TEXT,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMP WITH TIME ZONE,
  completed_early BOOLEAN,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX countdown_user_id_idx ON countdowns(user_id);
CREATE INDEX countdown_target_date_idx ON countdowns(target_date);
CREATE INDEX countdown_status_idx ON countdowns(user_id, is_completed, is_archived);
```

## Testing

Run tests with:

```bash
# All tests
pnpm test

# Countdown tests only
pnpm test countdown

# Watch mode
pnpm test:watch
```

Test coverage includes:
- Schema validation
- Business rule enforcement
- API endpoint testing
- Component rendering
- Edge case handling

## Performance Tips

1. **Sorting**: Client-side sorting for small datasets (< 100 items)
2. **Filtering**: Use query parameters for large result sets
3. **Real-time**: Set up WebSocket connection for live updates (future)
4. **Caching**: tRPC client handles caching automatically

## Common Issues

### "Free tier limited to 5 active countdowns"
- Free users can have max 5 active countdowns
- Archive old ones to create new ones
- Upgrade to premium for unlimited

### "Target date must be in the future"
- Ensure date/time is set to future
- Must be at least 1 minute from now
- Check timezone settings

### "Cannot modify target date of completed countdown"
- Completed countdowns are immutable
- Can still update title, description, color, icon
- Archive and create new one if date needs changing

### "Invalid password"
- Password is case-sensitive
- Must match user's actual password
- Try to reset password if forgotten

## Files Reference

- **Schema**: `/packages/database/src/schema/countdowns.ts`
- **Service**: `/packages/countdown/src/lib/service.ts`
- **Router**: `/apps/web/src/server/trpc/routers/countdown.ts`
- **Components**: `/apps/web/src/components/countdown/`
- **Tests**: Various `__tests__` directories
- **Documentation**: This file and `SPEC-COUNTDOWN-001.md`

## Migration from Old System

If migrating from existing countdown system:

1. Run database migration to create new table
2. Migrate existing data (write migration script)
3. Update frontend to use new components
4. Test all functionality
5. Archive old system

## Support

For issues or questions:
1. Check SPEC-COUNTDOWN-001.md for detailed docs
2. Review test files for usage examples
3. Check component JSDoc comments
4. File GitHub issue with reproduction steps
