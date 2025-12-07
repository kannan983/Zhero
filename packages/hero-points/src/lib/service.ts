import {
  users,
  heroPointHistory,
  type User,
  type HeroPointHistory,
} from '@zhero/database/schema';
import { eq } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';

export interface AwardResult {
  totalAwarded: number;
  breakdown: {
    earlyCompletion: number;
    streakBonus: number;
    firstCompletion: number;
  };
  newTotal: number;
  newStreak: number;
  newLongestStreak: number;
  bonusAvailableAt: number;
}

export interface StreakInfo {
  current: number;
  longest: number;
  nextBonusAt: number;
  bonusAvailableIn: number;
}

export interface PointHistory {
  id: string;
  points: number;
  reason: 'early_completion' | 'streak_bonus' | 'first_completion';
  countdownTitle?: string;
  createdAt: Date;
}

export class HeroPointsService {
  constructor(private db: any) {}

  /**
   * Award points for countdown completion
   * Handles early completion bonus, streak bonus, and first completion bonus
   */
  async awardCompletion(
    userId: string,
    completedEarly: boolean,
    countdownId: string,
    countdownTitle: string
  ): Promise<AwardResult> {
    // Get current user state
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    if (!user) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'User not found',
      });
    }

    let totalAwarded = 0;
    const breakdown = {
      earlyCompletion: 0,
      streakBonus: 0,
      firstCompletion: 0,
    };

    // Track new streak and points
    let newStreak = user.currentStreak;
    let newLongestStreak = user.longestStreak;
    let newHeroPoints = user.heroPoints;
    const histories: Array<{
      userId: string;
      points: number;
      reason: 'early_completion' | 'streak_bonus' | 'first_completion';
      countdownId: string;
      countdownTitle: string;
    }> = [];

    // Award early completion bonus
    if (completedEarly) {
      breakdown.earlyCompletion = 1;
      totalAwarded += 1;
      newHeroPoints += 1;
      histories.push({
        userId,
        points: 1,
        reason: 'early_completion',
        countdownId,
        countdownTitle,
      });
    } else {
      // Late completion resets streak
      newStreak = 0;
    }

    // If early, increment streak and check for bonus
    if (completedEarly) {
      newStreak += 1;

      // Update longest streak if needed
      if (newStreak > newLongestStreak) {
        newLongestStreak = newStreak;
      }

      // Award streak bonus every 3 completions
      if (newStreak > 0 && newStreak % 3 === 0) {
        breakdown.streakBonus = 2;
        totalAwarded += 2;
        newHeroPoints += 2;
        histories.push({
          userId,
          points: 2,
          reason: 'streak_bonus',
          countdownId,
          countdownTitle,
        });
      }
    }

    // Award first completion bonus (one-time)
    if (!user.hasCompletedFirst) {
      breakdown.firstCompletion = 1;
      totalAwarded += 1;
      newHeroPoints += 1;
      histories.push({
        userId,
        points: 1,
        reason: 'first_completion',
        countdownId,
        countdownTitle,
      });
    }

    // Calculate next bonus milestone
    const nextBonusAt = newStreak > 0 ? 3 - (newStreak % 3) : 3;
    const bonusAvailableIn = nextBonusAt;

    // Update user in transaction
    await this.db
      .update(users)
      .set({
        heroPoints: newHeroPoints,
        currentStreak: newStreak,
        longestStreak: newLongestStreak,
        hasCompletedFirst: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    // Insert history records
    if (histories.length > 0) {
      await this.db.insert(heroPointHistory).values(histories);
    }

    return {
      totalAwarded,
      breakdown,
      newTotal: newHeroPoints,
      newStreak,
      newLongestStreak,
      bonusAvailableAt: nextBonusAt,
    };
  }

  /**
   * Get total hero points for a user
   */
  async getTotal(userId: string): Promise<number> {
    const [user] = await this.db
      .select({ heroPoints: users.heroPoints })
      .from(users)
      .where(eq(users.id, userId));

    if (!user) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'User not found',
      });
    }

    return user.heroPoints;
  }

  /**
   * Get paginated hero points history
   */
  async getHistory(
    userId: string,
    options: { limit: number; offset: number }
  ): Promise<{ history: PointHistory[]; hasMore: boolean }> {
    const { limit, offset } = options;

    // Fetch one extra to determine if there are more
    const records = await this.db
      .select()
      .from(heroPointHistory)
      .where(eq(heroPointHistory.userId, userId))
      .orderBy((table: any) => table.createdAt)
      .limit(limit + 1)
      .offset(offset);

    const hasMore = records.length > limit;
    const history = records.slice(0, limit).map((record: HeroPointHistory) => ({
      id: record.id,
      points: record.points,
      reason: record.reason as 'early_completion' | 'streak_bonus' | 'first_completion',
      countdownTitle: record.countdownTitle || undefined,
      createdAt: record.createdAt,
    }));

    return { history, hasMore };
  }

  /**
   * Get streak information for a user
   */
  async getStreakInfo(userId: string): Promise<StreakInfo> {
    const [user] = await this.db
      .select({
        currentStreak: users.currentStreak,
        longestStreak: users.longestStreak,
      })
      .from(users)
      .where(eq(users.id, userId));

    if (!user) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'User not found',
      });
    }

    const nextBonusAt =
      user.currentStreak > 0 ? 3 - (user.currentStreak % 3) : 3;

    return {
      current: user.currentStreak,
      longest: user.longestStreak,
      nextBonusAt,
      bonusAvailableIn: nextBonusAt,
    };
  }
}
