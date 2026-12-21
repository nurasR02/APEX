import { mutation, query } from './_generated/server';
import { v } from 'convex/values';
import type { QueryCtx, MutationCtx } from './_generated/server';
import { requireUserId } from './auth';
import { startOfLocalDay } from '../lib/streak';

export async function findUser(ctx: QueryCtx | MutationCtx, userId: string) {
  return await ctx.db
    .query('users')
    .withIndex('by_userId', (q) => q.eq('userId', userId))
    .first();
}

// Create a user record if it doesn't exist (runs on login)
export const createUserIfNotExists = mutation({
  args: { username: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);

    const existingUser = await findUser(ctx, userId);
    if (existingUser) return existingUser;

    // lastStreakUpdate stays unset: the first solved problem must start the
    // streak at 1. Seeding it with today made that first solve count as
    // "already counted today" and left the streak on 0.
    const newUserId = await ctx.db.insert('users', {
      userId,
      username: args.username,
      totalSolved: 0,
      totalSubmissions: 0,
      wins: 0,
      matchesPlayed: 0,
      visitDays: [startOfLocalDay(Date.now())],
      currentStreak: 0,
      bestTime: undefined,
      joinedAt: Date.now(),
    });

    return await ctx.db.get(newUserId);
  },
});

/** How many days a year the calendar goes back. Older days fall off the end. */
const VISIT_DAYS_KEPT = 400;

/** Mark today as a day the user showed up. Idempotent: one entry per day. */
export const recordVisit = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const user = await findUser(ctx, userId);
    if (!user) return null;

    const today = startOfLocalDay(Date.now());
    const days = user.visitDays ?? [];
    if (days.includes(today)) return null;

    await ctx.db.patch(user._id, { visitDays: [...days, today].slice(-VISIT_DAYS_KEPT) });
    return today;
  },
});

/** The signed-in user's own record. */
export const getUserById = query({
  args: {},
  handler: async (ctx) => findUser(ctx, await requireUserId(ctx)),
});

/** The signed-in user's own stats. */
export const getUserStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const user = await findUser(ctx, userId);
    if (!user) return null;

    const recentSubmissions = await ctx.db
      .query('submissions')
      .withIndex('by_userId', (q) => q.eq('userId', userId))
      .order('desc')
      .take(10);

    // totalSubmissions is a counter on the row: collecting every submission
    // just to count them pulled all the stored source code with it.
    return { ...user, totalSubmissions: user.totalSubmissions ?? 0, visitDays: user.visitDays ?? [], recentSubmissions };
  },
});
