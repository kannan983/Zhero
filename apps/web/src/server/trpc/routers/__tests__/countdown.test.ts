import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createId } from '@paralleldrive/cuid2';
import { TRPCError } from '@trpc/server';
import { CountdownService } from '@zhero/countdown';

describe('CountdownService Integration Tests', () => {
  let service: CountdownService;
  let mockDb: any;
  let mockVerifyPassword: any;

  const userId = createId();
  const now = new Date();
  const futureDate = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const mockCountdown = {
    id: createId(),
    title: 'My Countdown',
    description: 'Test countdown',
    targetDate: futureDate,
    color: '#6366f1',
    icon: '🎉',
    isCompleted: false,
    completedAt: null,
    completedEarly: null,
    isPinned: false,
    isArchived: false,
    userId,
    createdAt: now,
    updatedAt: now,
  };

  beforeEach(() => {
    mockVerifyPassword = vi.fn();
    mockDb = {
      select: vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      }),
      insert: vi.fn().mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([mockCountdown]),
        }),
      }),
      update: vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([mockCountdown]),
        }),
      }),
    };

    service = new CountdownService(mockDb, mockVerifyPassword);
  });

  describe('create', () => {
    it('should successfully create a countdown', async () => {
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      const result = await service.create(userId, 'FREE', {
        title: 'My Countdown',
        description: 'Test',
        targetDate: futureDate,
        color: '#6366f1',
      });

      expect(result).toBeDefined();
      expect(result.title).toBe('My Countdown');
      expect(result.userId).toBe(userId);
    });

    it('should reject invalid target date', async () => {
      const pastDate = new Date(now.getTime() - 1000);

      await expect(
        service.create(userId, 'FREE', {
          title: 'My Countdown',
          targetDate: pastDate,
        })
      ).rejects.toThrow('Target date must be in the future');
    });

    it('should enforce free tier limit', async () => {
      // Mock 5 existing countdowns for free user
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue(Array(5).fill({})),
        }),
      });

      await expect(
        service.create(userId, 'FREE', {
          title: 'My Countdown',
          targetDate: futureDate,
        })
      ).rejects.toThrow('Free tier limited to 5 active countdowns');
    });

    it('should allow premium user to create unlimited countdowns', async () => {
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      const result = await service.create(userId, 'PREMIUM', {
        title: 'Premium Countdown',
        targetDate: futureDate,
      });

      expect(result).toBeDefined();
    });
  });

  describe('get', () => {
    it('should return countdown if owned by user', async () => {
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([mockCountdown]),
        }),
      });

      const result = await service.get(userId, mockCountdown.id);
      expect(result).toEqual(mockCountdown);
    });

    it('should throw if countdown not found', async () => {
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      await expect(service.get(userId, 'invalid-id')).rejects.toThrow(
        'Countdown not found'
      );
    });

    it('should not return countdown of other user', async () => {
      const otherUserId = createId();
      const otherUserCountdown = { ...mockCountdown, userId: otherUserId };

      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([otherUserCountdown]),
        }),
      });

      await expect(service.get(userId, mockCountdown.id)).rejects.toThrow(
        'Countdown not found'
      );
    });
  });

  describe('list', () => {
    it('should return all active countdowns by default', async () => {
      const countdowns = [mockCountdown, { ...mockCountdown, id: createId() }];

      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue(countdowns),
        }),
      });

      const result = await service.list(userId);
      expect(result.length).toBe(2);
    });

    it('should filter completed countdowns', async () => {
      const completed = { ...mockCountdown, isCompleted: true };
      const active = mockCountdown;

      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([completed, active]),
        }),
      });

      const result = await service.list(userId, { includeCompleted: false });
      expect(result).toContain(active);
    });

    it('should filter archived countdowns', async () => {
      const archived = { ...mockCountdown, isArchived: true };
      const active = mockCountdown;

      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([archived, active]),
        }),
      });

      const result = await service.list(userId, { includeArchived: false });
      expect(result).toContain(active);
    });

    it('should sort by targetDate', async () => {
      const c1 = { ...mockCountdown, targetDate: new Date(futureDate.getTime() + 1000) };
      const c2 = { ...mockCountdown, targetDate: new Date(futureDate.getTime() - 1000) };

      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([c1, c2]),
        }),
      });

      const result = await service.list(userId, { sort: 'targetDate', order: 'asc' });
      expect(result[0]).toEqual(c2);
      expect(result[1]).toEqual(c1);
    });
  });

  describe('update', () => {
    it('should update countdown details', async () => {
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([mockCountdown]),
        }),
      });

      const updatedCountdown = { ...mockCountdown, title: 'Updated Title' };
      mockDb.update.mockReturnValueOnce({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([updatedCountdown]),
        }),
      });

      const result = await service.update(userId, mockCountdown.id, {
        title: 'Updated Title',
      });

      expect(result.title).toBe('Updated Title');
    });

    it('should prevent updating target date on completed countdown', async () => {
      const completed = { ...mockCountdown, isCompleted: true };

      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([completed]),
        }),
      });

      await expect(
        service.update(userId, mockCountdown.id, {
          targetDate: new Date(futureDate.getTime() + 1000),
        })
      ).rejects.toThrow('Cannot modify target date of completed countdown');
    });

    it('should auto-unpin others when pinning', async () => {
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([mockCountdown]),
        }),
      });

      const pinnedCountdown = { ...mockCountdown, isPinned: true };
      mockDb.update.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([pinnedCountdown]),
        }),
      });

      const result = await service.update(userId, mockCountdown.id, {
        isPinned: true,
      });

      expect(result.isPinned).toBe(true);
      expect(mockDb.update).toHaveBeenCalledTimes(2); // Once for unpin others, once for this
    });
  });

  describe('complete', () => {
    it('should mark countdown as completed', async () => {
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([mockCountdown]),
        }),
      });

      const completed = {
        ...mockCountdown,
        isCompleted: true,
        completedAt: now,
        completedEarly: true,
      };
      mockDb.update.mockReturnValueOnce({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([completed]),
        }),
      });

      const result = await service.complete(userId, mockCountdown.id, 'password');
      expect(result.isCompleted).toBe(true);
      expect(result.completedAt).toBeDefined();
    });

    it('should set completedEarly if completed before target date', async () => {
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([mockCountdown]),
        }),
      });

      const completed = {
        ...mockCountdown,
        isCompleted: true,
        completedAt: new Date(now.getTime() + 10 * 60 * 1000),
        completedEarly: true,
      };
      mockDb.update.mockReturnValueOnce({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([completed]),
        }),
      });

      const result = await service.complete(userId, mockCountdown.id, 'password');
      expect(result.completedEarly).toBe(true);
    });

    it('should throw if already completed', async () => {
      const completed = { ...mockCountdown, isCompleted: true };

      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([completed]),
        }),
      });

      await expect(service.complete(userId, mockCountdown.id, 'password')).rejects.toThrow(
        'Countdown is already completed'
      );
    });
  });

  describe('delete (archive)', () => {
    it('should archive countdown', async () => {
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([mockCountdown]),
        }),
      });

      const archived = { ...mockCountdown, isArchived: true };
      mockDb.update.mockReturnValueOnce({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([archived]),
        }),
      });

      const result = await service.delete(userId, mockCountdown.id);
      expect(result.isArchived).toBe(true);
    });
  });

  describe('pin/unpin', () => {
    it('should pin countdown and unpin others', async () => {
      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([mockCountdown]),
        }),
      });

      const pinned = { ...mockCountdown, isPinned: true };
      mockDb.update.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([pinned]),
        }),
      });

      const result = await service.pin(userId, mockCountdown.id);
      expect(result.isPinned).toBe(true);
    });

    it('should unpin countdown', async () => {
      const pinned = { ...mockCountdown, isPinned: true };

      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([pinned]),
        }),
      });

      const unpinned = { ...pinned, isPinned: false };
      mockDb.update.mockReturnValueOnce({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([unpinned]),
        }),
      });

      const result = await service.unpin(userId, mockCountdown.id);
      expect(result.isPinned).toBe(false);
    });
  });

  describe('getStats', () => {
    it('should calculate correct statistics', async () => {
      const countdowns = [
        mockCountdown, // active
        { ...mockCountdown, id: createId() }, // active
        { ...mockCountdown, id: createId(), isCompleted: true }, // completed
        { ...mockCountdown, id: createId(), isArchived: true }, // archived
        { ...mockCountdown, id: createId(), isPinned: true }, // pinned (active)
      ];

      mockDb.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue(countdowns),
        }),
      });

      const stats = await service.getStats(userId);
      expect(stats.activeCount).toBe(3); // 3 active (including pinned)
      expect(stats.completedCount).toBe(1);
      expect(stats.archivedCount).toBe(1);
      expect(stats.pinnedCount).toBe(1);
    });
  });
});
