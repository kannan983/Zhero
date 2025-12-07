import { describe, it, expect, beforeEach, vi } from 'vitest';
import { HeroPointsService } from '../src/lib/service';

describe('HeroPointsService', () => {
  let service: HeroPointsService;
  let mockDb: any;
  let userId = 'test-user-1';
  let countdownId = 'test-countdown-1';
  let countdownTitle = 'Test Countdown';

  beforeEach(() => {
    // Mock database
    mockDb = {
      select: vi.fn(),
      insert: vi.fn(),
      update: vi.fn(),
    };

    service = new HeroPointsService(mockDb);
  });

  describe('awardCompletion', () => {
    it('should award 1 point for early completion', async () => {
      const mockUser = {
        id: userId,
        heroPoints: 10,
        currentStreak: 0,
        longestStreak: 0,
        hasCompletedFirst: true,
      };

      // Mock the select query for getting user
      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([mockUser]),
      };
      mockDb.select.mockReturnValue(selectMock);

      // Mock the update query
      const updateMock = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };
      mockDb.update.mockReturnValue(updateMock);

      // Mock insert for history
      const insertMock = {
        values: vi.fn().mockResolvedValue([]),
      };
      mockDb.insert.mockReturnValue(insertMock);

      const result = await service.awardCompletion(
        userId,
        true,
        countdownId,
        countdownTitle
      );

      expect(result.breakdown.earlyCompletion).toBe(1);
      expect(result.totalAwarded).toBe(1);
      expect(result.newTotal).toBe(11); // 10 + 1
    });

    it('should award 0 points for late completion', async () => {
      const mockUser = {
        id: userId,
        heroPoints: 10,
        currentStreak: 2,
        longestStreak: 3,
        hasCompletedFirst: true,
      };

      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([mockUser]),
      };
      mockDb.select.mockReturnValue(selectMock);

      const updateMock = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };
      mockDb.update.mockReturnValue(updateMock);

      const insertMock = {
        values: vi.fn().mockResolvedValue([]),
      };
      mockDb.insert.mockReturnValue(insertMock);

      const result = await service.awardCompletion(
        userId,
        false,
        countdownId,
        countdownTitle
      );

      expect(result.breakdown.earlyCompletion).toBe(0);
      expect(result.totalAwarded).toBe(0);
      expect(result.newTotal).toBe(10); // No change
      expect(result.newStreak).toBe(0); // Streak reset
    });

    it('should award 2 bonus points for streak of 3', async () => {
      const mockUser = {
        id: userId,
        heroPoints: 10,
        currentStreak: 2, // Will become 3
        longestStreak: 2,
        hasCompletedFirst: true,
      };

      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([mockUser]),
      };
      mockDb.select.mockReturnValue(selectMock);

      const updateMock = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };
      mockDb.update.mockReturnValue(updateMock);

      const insertMock = {
        values: vi.fn().mockResolvedValue([]),
      };
      mockDb.insert.mockReturnValue(insertMock);

      const result = await service.awardCompletion(
        userId,
        true,
        countdownId,
        countdownTitle
      );

      expect(result.breakdown.earlyCompletion).toBe(1);
      expect(result.breakdown.streakBonus).toBe(2);
      expect(result.totalAwarded).toBe(3); // 1 + 2
      expect(result.newTotal).toBe(13); // 10 + 3
      expect(result.newStreak).toBe(3);
    });

    it('should award 1 point for first completion (one-time)', async () => {
      const mockUser = {
        id: userId,
        heroPoints: 0,
        currentStreak: 0,
        longestStreak: 0,
        hasCompletedFirst: false,
      };

      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([mockUser]),
      };
      mockDb.select.mockReturnValue(selectMock);

      const updateMock = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };
      mockDb.update.mockReturnValue(updateMock);

      const insertMock = {
        values: vi.fn().mockResolvedValue([]),
      };
      mockDb.insert.mockReturnValue(insertMock);

      const result = await service.awardCompletion(
        userId,
        true,
        countdownId,
        countdownTitle
      );

      expect(result.breakdown.firstCompletion).toBe(1);
      expect(result.totalAwarded).toBe(2); // 1 early + 1 first
      expect(result.newTotal).toBe(2);
    });

    it('should not award first completion bonus on second completion', async () => {
      const mockUser = {
        id: userId,
        heroPoints: 2,
        currentStreak: 1,
        longestStreak: 1,
        hasCompletedFirst: true,
      };

      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([mockUser]),
      };
      mockDb.select.mockReturnValue(selectMock);

      const updateMock = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };
      mockDb.update.mockReturnValue(updateMock);

      const insertMock = {
        values: vi.fn().mockResolvedValue([]),
      };
      mockDb.insert.mockReturnValue(insertMock);

      const result = await service.awardCompletion(
        userId,
        true,
        countdownId,
        countdownTitle
      );

      expect(result.breakdown.firstCompletion).toBe(0);
      expect(result.totalAwarded).toBe(1); // Only early completion
      expect(result.newTotal).toBe(3); // 2 + 1
    });

    it('should update longestStreak when current streak exceeds it', async () => {
      const mockUser = {
        id: userId,
        heroPoints: 5,
        currentStreak: 2,
        longestStreak: 2,
        hasCompletedFirst: true,
      };

      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([mockUser]),
      };
      mockDb.select.mockReturnValue(selectMock);

      const updateMock = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };
      mockDb.update.mockReturnValue(updateMock);

      const insertMock = {
        values: vi.fn().mockResolvedValue([]),
      };
      mockDb.insert.mockReturnValue(insertMock);

      const result = await service.awardCompletion(
        userId,
        true,
        countdownId,
        countdownTitle
      );

      expect(result.newStreak).toBe(3);
      expect(result.newLongestStreak).toBe(3);
    });

    it('should calculate nextBonusAt correctly for streak of 3', async () => {
      const mockUser = {
        id: userId,
        heroPoints: 10,
        currentStreak: 2,
        longestStreak: 2,
        hasCompletedFirst: true,
      };

      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([mockUser]),
      };
      mockDb.select.mockReturnValue(selectMock);

      const updateMock = {
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };
      mockDb.update.mockReturnValue(updateMock);

      const insertMock = {
        values: vi.fn().mockResolvedValue([]),
      };
      mockDb.insert.mockReturnValue(insertMock);

      const result = await service.awardCompletion(
        userId,
        true,
        countdownId,
        countdownTitle
      );

      // After earning 3 streak, nextBonusAt should be 3 (next bonus at 6)
      expect(result.bonusAvailableAt).toBe(3);
    });

    it('should throw error if user not found', async () => {
      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };
      mockDb.select.mockReturnValue(selectMock);

      await expect(
        service.awardCompletion(userId, true, countdownId, countdownTitle)
      ).rejects.toThrow('User not found');
    });
  });

  describe('getTotal', () => {
    it('should return user hero points', async () => {
      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([{ heroPoints: 42 }]),
      };
      mockDb.select.mockReturnValue(selectMock);

      const total = await service.getTotal(userId);

      expect(total).toBe(42);
    });

    it('should throw error if user not found', async () => {
      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };
      mockDb.select.mockReturnValue(selectMock);

      await expect(service.getTotal(userId)).rejects.toThrow('User not found');
    });
  });

  describe('getHistory', () => {
    it('should return paginated history', async () => {
      const mockHistory = [
        {
          id: 'h1',
          points: 1,
          reason: 'early_completion',
          countdownTitle: 'Test',
          createdAt: new Date(),
        },
        {
          id: 'h2',
          points: 2,
          reason: 'streak_bonus',
          countdownTitle: 'Test 2',
          createdAt: new Date(),
        },
      ];

      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        offset: vi.fn().mockResolvedValue(mockHistory),
      });

      const result = await service.getHistory(userId, { limit: 10, offset: 0 });

      expect(result.history).toHaveLength(2);
      expect(result.hasMore).toBe(false);
    });

    it('should indicate hasMore when result exceeds limit', async () => {
      const mockHistory = Array.from({ length: 11 }, (_, i) => ({
        id: `h${i}`,
        points: 1,
        reason: 'early_completion' as const,
        countdownTitle: `Test ${i}`,
        createdAt: new Date(),
      }));

      mockDb.select.mockReturnValue({
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        offset: vi.fn().mockResolvedValue(mockHistory),
      });

      const result = await service.getHistory(userId, { limit: 10, offset: 0 });

      expect(result.history).toHaveLength(10);
      expect(result.hasMore).toBe(true);
    });
  });

  describe('getStreakInfo', () => {
    it('should return streak information', async () => {
      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([
          {
            currentStreak: 5,
            longestStreak: 8,
          },
        ]),
      };
      mockDb.select.mockReturnValue(selectMock);

      const info = await service.getStreakInfo(userId);

      expect(info.current).toBe(5);
      expect(info.longest).toBe(8);
      expect(info.nextBonusAt).toBe(1); // 5 % 3 = 2, so 3 - 2 = 1
    });

    it('should return nextBonusAt as 3 when streak is 0', async () => {
      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([
          {
            currentStreak: 0,
            longestStreak: 5,
          },
        ]),
      };
      mockDb.select.mockReturnValue(selectMock);

      const info = await service.getStreakInfo(userId);

      expect(info.nextBonusAt).toBe(3);
    });

    it('should throw error if user not found', async () => {
      const selectMock = {
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };
      mockDb.select.mockReturnValue(selectMock);

      await expect(service.getStreakInfo(userId)).rejects.toThrow(
        'User not found'
      );
    });
  });
});
