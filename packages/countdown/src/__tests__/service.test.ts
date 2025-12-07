import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createId } from '@paralleldrive/cuid2';
import { CountdownService } from '../lib/service';

// Mock database and utilities
const mockDb = {
  select: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

const mockVerifyPassword = vi.fn();

describe('CountdownService', () => {
  let service: CountdownService;
  const userId = createId();
  const now = new Date();
  const futureDate = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  beforeEach(() => {
    vi.clearAllMocks();
    service = new CountdownService(mockDb as any, mockVerifyPassword);
  });

  describe('validateTargetDate', () => {
    it('should throw if target date is in the past', () => {
      const pastDate = new Date(now.getTime() - 1000);
      expect(() => service.validateTargetDate(pastDate)).toThrow(
        'Target date must be in the future'
      );
    });

    it('should throw if target date is less than 1 minute in future', () => {
      const almostNow = new Date(now.getTime() + 30 * 1000);
      expect(() => service.validateTargetDate(almostNow)).toThrow(
        'Target date must be at least 1 minute in the future'
      );
    });

    it('should not throw if target date is valid', () => {
      expect(() => service.validateTargetDate(futureDate)).not.toThrow();
    });
  });

  describe('checkFreeTierLimit', () => {
    it('should throw if free user exceeds 5 active countdowns', async () => {
      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue(Array(5).fill({})),
        }),
      });

      await expect(
        service.checkFreeTierLimit(userId, 'FREE')
      ).rejects.toThrow('Free tier limited to 5 active countdowns');
    });

    it('should not throw if premium user', async () => {
      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      await expect(
        service.checkFreeTierLimit(userId, 'PREMIUM')
      ).resolves.not.toThrow();
    });

    it('should allow free user with less than 5 countdowns', async () => {
      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue(Array(3).fill({})),
        }),
      });

      await expect(
        service.checkFreeTierLimit(userId, 'FREE')
      ).resolves.not.toThrow();
    });
  });

  describe('create', () => {
    it('should create countdown with valid input', async () => {
      const input = {
        title: 'My Countdown',
        description: 'Test countdown',
        targetDate: futureDate,
        color: '#6366f1',
      };

      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      mockDb.insert.mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([
            {
              id: createId(),
              ...input,
              userId,
              isCompleted: false,
              isPinned: false,
              isArchived: false,
              completedAt: null,
              completedEarly: null,
              icon: null,
              createdAt: now,
              updatedAt: now,
            },
          ]),
        }),
      });

      const result = await service.create(userId, 'FREE', input);
      expect(result).toBeDefined();
      expect(result.title).toBe('My Countdown');
      expect(result.userId).toBe(userId);
    });

    it('should use default color if not provided', async () => {
      const input = {
        title: 'My Countdown',
        targetDate: futureDate,
      };

      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      mockDb.insert.mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([
            {
              id: createId(),
              ...input,
              userId,
              color: '#6366f1',
              description: null,
              isCompleted: false,
              isPinned: false,
              isArchived: false,
              completedAt: null,
              completedEarly: null,
              icon: null,
              createdAt: now,
              updatedAt: now,
            },
          ]),
        }),
      });

      const result = await service.create(userId, 'FREE', input);
      expect(result.color).toBe('#6366f1');
    });
  });

  describe('complete', () => {
    it('should mark countdown as completed with correct time', async () => {
      const countdownId = createId();
      const incompleteCountdown = {
        id: countdownId,
        userId,
        isCompleted: false,
        completedAt: null,
        completedEarly: null,
        targetDate: futureDate,
      };
      const completedCountdown = {
        ...incompleteCountdown,
        isCompleted: true,
        completedAt: now,
        completedEarly: true,
      };

      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([incompleteCountdown]),
        }),
      });

      mockDb.update.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([completedCountdown]),
          }),
        }),
      });

      const result = await service.complete(userId, countdownId, 'password');
      expect(result.isCompleted).toBe(true);
      expect(result.completedAt).toBeDefined();
    });

    it('should throw if countdown not found', async () => {
      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      await expect(
        service.complete(userId, 'invalid-id', 'password')
      ).rejects.toThrow('Countdown not found');
    });

    it('should throw if countdown not owned by user', async () => {
      // When querying with userId filter, a countdown owned by another user won't be found
      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      await expect(
        service.complete(userId, 'countdown-id', 'password')
      ).rejects.toThrow('Countdown not found');
    });

    it('should throw if already completed', async () => {
      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([
            { id: 'countdown-id', userId, isCompleted: true },
          ]),
        }),
      });

      await expect(
        service.complete(userId, 'countdown-id', 'password')
      ).rejects.toThrow('Countdown is already completed');
    });
  });

  describe('pin', () => {
    it('should unpin other countdowns when pinning new one', async () => {
      const countdownId = createId();
      const otherCountdownId = createId();

      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn()
            .mockResolvedValueOnce([
              {
                id: countdownId,
                userId,
                isPinned: false,
              },
            ])
            .mockResolvedValueOnce([
              {
                id: otherCountdownId,
                userId,
                isPinned: true,
              },
            ]),
        }),
      });

      mockDb.update.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ isPinned: true }]),
          }),
        }),
      });

      const result = await service.pin(userId, countdownId);
      expect(result.isPinned).toBe(true);
    });

    it('should throw if countdown not found', async () => {
      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      await expect(service.pin(userId, 'invalid-id')).rejects.toThrow(
        'Countdown not found'
      );
    });
  });

  describe('unpin', () => {
    it('should unpin countdown', async () => {
      const countdownId = createId();

      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([
            {
              id: countdownId,
              userId,
              isPinned: true,
            },
          ]),
        }),
      });

      mockDb.update.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ isPinned: false }]),
          }),
        }),
      });

      const result = await service.unpin(userId, countdownId);
      expect(result.isPinned).toBe(false);
    });
  });

  describe('update', () => {
    it('should throw if trying to update target date on completed countdown', async () => {
      const countdownId = createId();
      const newTargetDate = new Date(futureDate.getTime() + 24 * 60 * 60 * 1000);

      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([
            {
              id: countdownId,
              userId,
              isCompleted: true,
              targetDate: futureDate,
            },
          ]),
        }),
      });

      await expect(
        service.update(userId, countdownId, { targetDate: newTargetDate })
      ).rejects.toThrow(
        'Cannot modify target date of completed countdown'
      );
    });

    it('should allow updating title and description', async () => {
      const countdownId = createId();

      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([
            {
              id: countdownId,
              userId,
              isCompleted: false,
              title: 'Old Title',
              description: 'Old Description',
            },
          ]),
        }),
      });

      mockDb.update.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([
              {
                id: countdownId,
                userId,
                title: 'New Title',
                description: 'New Description',
              },
            ]),
          }),
        }),
      });

      const result = await service.update(userId, countdownId, {
        title: 'New Title',
        description: 'New Description',
      });

      expect(result.title).toBe('New Title');
      expect(result.description).toBe('New Description');
    });
  });
});
