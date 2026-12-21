import { mutation, query } from './_generated/server';
import { v } from 'convex/values';
import { requireUserId, requireServerSecret } from './auth';
import { findUser } from './users';
import { nextStreak } from '../lib/streak';

/**
 * Record a judged submission.
 *
 * Only the server may call this. The browser used to decide `isCorrect` for
 * itself, so anyone could mark a problem solved without writing code. The
 * judging route in app/api/judge0/test runs the hidden tests and calls this.
 */
export const recordSubmission = mutation({
  args: {
    secret: v.string(),
    userId: v.string(),
    problemId: v.string(),
    isCorrect: v.boolean(),
    timeTaken: v.number(),
    hintsUsed: v.number(),
    code: v.optional(v.string()),
    language: v.optional(v.string()),
    executionTime: v.optional(v.string()),
    memory: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    requireServerSecret(args.secret);
    const { secret: _secret, ...submission } = args;
    const { userId, problemId, isCorrect, timeTaken } = submission;

    const user = await findUser(ctx, userId);
    if (!user) throw new Error('User not found');

    const submissionId = await ctx.db.insert('submissions', { ...submission, submittedAt: Date.now() });

    const updates: Record<string, number> = {
      totalSubmissions: (user.totalSubmissions ?? 0) + 1,
    };
    if (isCorrect) {
      // Only the first correct solve of a problem counts, so re-submitting the
      // same answer cannot inflate the total.
      const alreadySolved = await ctx.db
        .query('submissions')
        .withIndex('by_userId_problemId', (q) => q.eq('userId', userId).eq('problemId', problemId))
        .filter((q) => q.eq(q.field('isCorrect'), true))
        .first();
      if (!alreadySolved || alreadySolved._id === submissionId) updates.totalSolved = user.totalSolved + 1;
      if (!user.bestTime || timeTaken < user.bestTime) updates.bestTime = timeTaken;
    }

    const streak = nextStreak(user.currentStreak, user.lastStreakUpdate, Date.now());
    if (streak) Object.assign(updates, streak);

    await ctx.db.patch(user._id, updates);

    return {
      submissionId,
      userStats: {
        totalSolved: updates.totalSolved ?? user.totalSolved,
        currentStreak: streak?.currentStreak ?? user.currentStreak,
        bestTime: updates.bestTime ?? user.bestTime,
      },
    };
  },
});

/** The signed-in user's own submissions. */
export const getUserSubmissions = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    return await ctx.db
      .query('submissions')
      .withIndex('by_userId', (q) => q.eq('userId', userId))
      .order('desc')
      .collect();
  },
});

/** The signed-in user's own submissions for one problem. */
export const getUserProblemSubmissions = query({
  args: { problemId: v.string() },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    return await ctx.db
      .query('submissions')
      .withIndex('by_userId_problemId', (q) => q.eq('userId', userId).eq('problemId', args.problemId))
      .order('desc')
      .collect();
  },
});

/** The signed-in user's own submission stats. */
export const getUserSubmissionStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const submissions = await ctx.db
      .query('submissions')
      .withIndex('by_userId', (q) => q.eq('userId', userId))
      .collect();

    const totalSubmissions = submissions.length;
    const correctSubmissions = submissions.filter((s) => s.isCorrect).length;
    const totalTime = submissions.reduce((sum, s) => sum + s.timeTaken, 0);

    return {
      totalSubmissions,
      correctSubmissions,
      successRate: totalSubmissions ? Math.round((correctSubmissions / totalSubmissions) * 100) : 0,
      averageTime: totalSubmissions ? Math.round(totalTime / totalSubmissions) : 0,
    };
  },
});
