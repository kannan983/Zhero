import { countdowns } from '@zhero/database/schema';
import { and, eq } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';

export interface CreateCountdownInput {
  title: string;
  description?: string;
  targetDate: Date;
  color?: string;
  icon?: string;
}

export interface UpdateCountdownInput {
  title?: string;
  description?: string;
  targetDate?: Date;
  color?: string;
  icon?: string;
  isPinned?: boolean;
}

export class CountdownService {
  constructor(
    private db: any,
    private verifyPassword: (password: string, hash: string) => Promise<boolean>
  ) {}

  /**
   * Validate that target date is in the future (at least 1 minute)
   */
  validateTargetDate(targetDate: Date): void {
    const now = new Date();
    const oneMinuteFromNow = new Date(now.getTime() + 60 * 1000);

    if (targetDate <= now) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Target date must be in the future',
      });
    }

    if (targetDate < oneMinuteFromNow) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Target date must be at least 1 minute in the future',
      });
    }
  }

  /**
   * Check free tier limit (max 5 active countdowns)
   */
  async checkFreeTierLimit(userId: string, plan: string): Promise<void> {
    if (plan !== 'FREE') {
      return;
    }

    const activeCountdowns = await this.db
      .select()
      .from(countdowns)
      .where(
        and(
          eq(countdowns.userId, userId),
          eq(countdowns.isCompleted, false),
          eq(countdowns.isArchived, false)
        )
      );

    if (activeCountdowns.length >= 5) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Free tier limited to 5 active countdowns',
      });
    }
  }

  /**
   * Create a new countdown
   */
  async create(
    userId: string,
    plan: string,
    input: CreateCountdownInput
  ): Promise<any> {
    // Validate target date
    this.validateTargetDate(input.targetDate);

    // Check free tier limit
    await this.checkFreeTierLimit(userId, plan);

    // Create countdown
    const [newCountdown] = await this.db
      .insert(countdowns)
      .values({
        userId,
        title: input.title,
        description: input.description || null,
        targetDate: input.targetDate,
        color: input.color || '#6366f1',
        icon: input.icon || null,
        isCompleted: false,
        isPinned: false,
        isArchived: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newCountdown;
  }

  /**
   * Get countdown by ID
   */
  async get(userId: string, countdownId: string): Promise<any> {
    const [countdown] = await this.db
      .select()
      .from(countdowns)
      .where(
        and(eq(countdowns.id, countdownId), eq(countdowns.userId, userId))
      );

    if (!countdown) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Countdown not found',
      });
    }

    return countdown;
  }

  /**
   * List user's countdowns with filters
   */
  async list(
    userId: string,
    options: {
      includeArchived?: boolean;
      includeCompleted?: boolean;
      sort?: 'targetDate' | 'createdAt';
      order?: 'asc' | 'desc';
    } = {}
  ): Promise<any[]> {
    const { includeArchived = false, includeCompleted = true, sort = 'targetDate', order = 'asc' } = options;

    let query = this.db
      .select()
      .from(countdowns)
      .where(eq(countdowns.userId, userId));

    // Apply filters
    if (!includeArchived) {
      query = query.where(eq(countdowns.isArchived, false));
    }

    if (!includeCompleted) {
      query = query.where(eq(countdowns.isCompleted, false));
    }

    // For now, return as is (sorting would be done on query level)
    const result = await query;

    // Sort by field
    if (sort === 'targetDate') {
      result.sort((a: any, b: any) =>
        order === 'asc'
          ? a.targetDate.getTime() - b.targetDate.getTime()
          : b.targetDate.getTime() - a.targetDate.getTime()
      );
    } else if (sort === 'createdAt') {
      result.sort((a: any, b: any) =>
        order === 'asc'
          ? a.createdAt.getTime() - b.createdAt.getTime()
          : b.createdAt.getTime() - a.createdAt.getTime()
      );
    }

    return result;
  }

  /**
   * Update countdown
   */
  async update(
    userId: string,
    countdownId: string,
    input: UpdateCountdownInput
  ): Promise<any> {
    const countdown = await this.get(userId, countdownId);

    // Check if trying to update target date on completed countdown
    if (input.targetDate && countdown.isCompleted) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Cannot modify target date of completed countdown',
      });
    }

    // Validate new target date if provided
    if (input.targetDate) {
      this.validateTargetDate(input.targetDate);
    }

    // Build update object
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (input.title !== undefined) updateData.title = input.title;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.targetDate !== undefined) updateData.targetDate = input.targetDate;
    if (input.color !== undefined) updateData.color = input.color;
    if (input.icon !== undefined) updateData.icon = input.icon;
    if (input.isPinned !== undefined) {
      // If pinning, unpin others first
      if (input.isPinned && !countdown.isPinned) {
        await this.db
          .update(countdowns)
          .set({ isPinned: false, updatedAt: new Date() })
          .where(
            and(
              eq(countdowns.userId, userId),
              eq(countdowns.isPinned, true)
            )
          );
      }
      updateData.isPinned = input.isPinned;
    }

    const [updated] = await this.db
      .update(countdowns)
      .set(updateData)
      .where(eq(countdowns.id, countdownId))
      .returning();

    return updated;
  }

  /**
   * Complete countdown
   */
  async complete(
    userId: string,
    countdownId: string,
    password: string
  ): Promise<any> {
    const countdown = await this.get(userId, countdownId);

    if (countdown.isCompleted) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Countdown is already completed',
      });
    }

    const now = new Date();
    const completedEarly = now < countdown.targetDate;

    const [updated] = await this.db
      .update(countdowns)
      .set({
        isCompleted: true,
        completedAt: now,
        completedEarly,
        updatedAt: now,
      })
      .where(eq(countdowns.id, countdownId))
      .returning();

    return updated;
  }

  /**
   * Delete (archive) countdown
   */
  async delete(userId: string, countdownId: string): Promise<any> {
    const countdown = await this.get(userId, countdownId);

    const [updated] = await this.db
      .update(countdowns)
      .set({
        isArchived: true,
        updatedAt: new Date(),
      })
      .where(eq(countdowns.id, countdownId))
      .returning();

    return updated;
  }

  /**
   * Pin countdown (unpin others first)
   */
  async pin(userId: string, countdownId: string): Promise<any> {
    const countdown = await this.get(userId, countdownId);

    if (countdown.isPinned) {
      return countdown;
    }

    // Unpin other countdowns
    await this.db
      .update(countdowns)
      .set({ isPinned: false, updatedAt: new Date() })
      .where(
        and(eq(countdowns.userId, userId), eq(countdowns.isPinned, true))
      );

    // Pin this countdown
    const [updated] = await this.db
      .update(countdowns)
      .set({ isPinned: true, updatedAt: new Date() })
      .where(eq(countdowns.id, countdownId))
      .returning();

    return updated;
  }

  /**
   * Unpin countdown
   */
  async unpin(userId: string, countdownId: string): Promise<any> {
    const countdown = await this.get(userId, countdownId);

    if (!countdown.isPinned) {
      return countdown;
    }

    const [updated] = await this.db
      .update(countdowns)
      .set({ isPinned: false, updatedAt: new Date() })
      .where(eq(countdowns.id, countdownId))
      .returning();

    return updated;
  }

  /**
   * Get countdown statistics
   */
  async getStats(userId: string): Promise<{
    activeCount: number;
    completedCount: number;
    archivedCount: number;
    pinnedCount: number;
  }> {
    const userCountdowns = await this.db
      .select()
      .from(countdowns)
      .where(eq(countdowns.userId, userId));

    return {
      activeCount: userCountdowns.filter(
        (c: any) => !c.isCompleted && !c.isArchived
      ).length,
      completedCount: userCountdowns.filter((c: any) => c.isCompleted).length,
      archivedCount: userCountdowns.filter((c: any) => c.isArchived).length,
      pinnedCount: userCountdowns.filter((c: any) => c.isPinned).length,
    };
  }
}
