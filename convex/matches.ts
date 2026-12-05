import { mutation, query } from './_generated/server';
import type { MutationCtx } from './_generated/server';
import { v } from 'convex/values';
import { requireUserId, requireServerSecret } from './auth';
import { findUser } from './users';

/** Join the waiting room for a problem, or open one. */
export const createMatch = mutation({
  args: { problemId: v.string() },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const { problemId } = args;

    const waitingAsPlayer1 = await ctx.db
      .query('matches')
      .withIndex('by_userId1_status', (q) => q.eq('userId1', userId).eq('status', 'waiting'))
      .first();
    const waitingAsPlayer2 = await ctx.db
      .query('matches')
      .withIndex('by_userId2_status', (q) => q.eq('userId2', userId).eq('status', 'waiting'))
      .first();
    if (waitingAsPlayer1 || waitingAsPlayer2) throw new Error('You are already in an active match queue');

    const existingMatch = await ctx.db
      .query('matches')
      .withIndex('by_status', (q) => q.eq('status', 'waiting'))
      .filter((q) => q.eq(q.field('problemId'), problemId))
      .first();

    if (existingMatch) {
      await ctx.db.patch(existingMatch._id, { userId2: userId, status: 'in-progress', startedAt: Date.now() });
      await addPlayed(ctx, existingMatch.userId1);
      await addPlayed(ctx, userId);
      return existingMatch._id;
    }

    return await ctx.db.insert('matches', {
      userId1: userId,
      userId2: undefined,
      problemId,
      status: 'waiting',
      createdAt: Date.now(),
      winnerId: undefined,
      startedAt: undefined,
      completedAt: undefined,
    });
  },
});

/** One match, live. Only the two players may watch it. */
export const subscribeToMatch = query({
  args: { matchId: v.id('matches') },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const match = await ctx.db.get(args.matchId);
    if (!match) return null;
    if (match.userId1 !== userId && match.userId2 !== userId) return null;

    // Names come with the match: a player must not be able to read any other
    // user's row just by knowing their id.
    const player1 = await findUser(ctx, match.userId1);
    const player2 = match.userId2 ? await findUser(ctx, match.userId2) : null;
    return {
      ...match,
      player1Name: player1?.username ?? null,
      player2Name: player2?.username ?? null,
    };
  },
});

/** The signed-in user's own matches. */
export const getUserMatches = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const asPlayer1 = await ctx.db
      .query('matches')
      .withIndex('by_userId1', (q) => q.eq('userId1', userId))
      .collect();
    const asPlayer2 = await ctx.db
      .query('matches')
      .withIndex('by_userId2', (q) => q.eq('userId2', userId))
      .collect();
    return [...asPlayer1, ...asPlayer2].sort((a, b) => b.createdAt - a.createdAt);
  },
});

/**
 * End a match with a winner. Server only: the browser used to compare the
 * output against the expected answer itself and then declare its own win.
 * The judging route calls this after running the hidden tests.
 */
export const markMatchWon = mutation({
  args: { secret: v.string(), matchId: v.id('matches'), winnerId: v.string() },
  handler: async (ctx, args) => {
    requireServerSecret(args.secret);

    const match = await ctx.db.get(args.matchId);
    if (!match) throw new Error('Match not found');
    if (match.status !== 'in-progress') throw new Error('This match is not running');
    if (match.userId1 !== args.winnerId && match.userId2 !== args.winnerId) {
      throw new Error('That player is not in this match');
    }

    await ctx.db.patch(args.matchId, { status: 'completed', winnerId: args.winnerId, completedAt: Date.now() });
    await addWin(ctx, args.winnerId);
  },
});

/** Give up a running match: the opponent wins. */
export const forfeitMatch = mutation({
  args: { matchId: v.id('matches'), reason: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const match = await ctx.db.get(args.matchId);
    if (!match) throw new Error('Match not found');
    if (match.userId1 !== userId && match.userId2 !== userId) throw new Error('You are not in this match');
    if (match.status !== 'in-progress') throw new Error('This match is not running');

    const winnerId = match.userId1 === userId ? match.userId2 : match.userId1;
    if (!winnerId) throw new Error('This match has no opponent yet');

    await ctx.db.patch(args.matchId, {
      status: 'forfeited',
      winnerId,
      completedAt: Date.now(),
      forfeitReason: args.reason || 'left_match',
    });
    await addWin(ctx, winnerId);
  },
});

/** Leave the waiting room before anyone joined. */
export const cancelMatch = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const waiting =
      (await ctx.db
        .query('matches')
        .withIndex('by_userId1_status', (q) => q.eq('userId1', userId).eq('status', 'waiting'))
        .first()) ??
      (await ctx.db
        .query('matches')
        .withIndex('by_userId2_status', (q) => q.eq('userId2', userId).eq('status', 'waiting'))
        .first());

    if (!waiting) return { success: false, message: 'No active match found' };
    await ctx.db.delete(waiting._id);
    return { success: true, matchId: waiting._id };
  },
});

/** Is the signed-in user already waiting somewhere? */
export const getUserActiveMatch = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    return (
      (await ctx.db
        .query('matches')
        .withIndex('by_userId1_status', (q) => q.eq('userId1', userId).eq('status', 'waiting'))
        .first()) ??
      (await ctx.db
        .query('matches')
        .withIndex('by_userId2_status', (q) => q.eq('userId2', userId).eq('status', 'waiting'))
        .first()) ??
      null
    );
  },
});

/** The signed-in user's own arena record. */
export const getUserArenaStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const asPlayer1 = await ctx.db
      .query('matches')
      .withIndex('by_userId1', (q) => q.eq('userId1', userId))
      .collect();
    // by_userId2 is an index that already exists; this used to scan the whole table.
    const asPlayer2 = await ctx.db
      .query('matches')
      .withIndex('by_userId2', (q) => q.eq('userId2', userId))
      .collect();
    const allMatches = [...asPlayer1, ...asPlayer2];

    const totalMatches = allMatches.length;
    const wins = allMatches.filter((m) => m.winnerId === userId).length;
    const losses = allMatches.filter((m) => m.status === 'completed' && m.winnerId !== userId).length;
    const forfeits = allMatches.filter((m) => m.status === 'forfeited' && m.winnerId !== userId).length;

    return {
      totalMatches,
      wins,
      losses,
      forfeits,
      winRate: totalMatches ? Math.round((wins / totalMatches) * 100) : 0,
      recentMatches: allMatches.sort((a, b) => b.createdAt - a.createdAt).slice(0, 5),
    };
  },
});

/**
 * Top 20 by wins. Reads 20 user rows through an index; it used to load every
 * match ever played, on every view, for every watcher.
 */
export const getLeaderboard = query({
  args: {},
  handler: async (ctx) => {
    const top = await ctx.db.query('users').withIndex('by_wins').order('desc').take(20);
    return top
      .filter((u) => (u.wins ?? 0) > 0)
      .map((u) => {
        const wins = u.wins ?? 0;
        const totalMatches = u.matchesPlayed ?? 0;
        return {
          userId: u.userId,
          wins,
          totalMatches,
          winRate: totalMatches ? Math.round((wins / totalMatches) * 100) : 0,
          username: u.username || `User ${u.userId.slice(0, 8)}`,
          joinedAt: u.joinedAt,
        };
      });
  },
});

async function addWin(ctx: MutationCtx, userId: string) {
  const user = await findUser(ctx, userId);
  if (user) await ctx.db.patch(user._id, { wins: (user.wins ?? 0) + 1 });
}

async function addPlayed(ctx: MutationCtx, userId: string) {
  const user = await findUser(ctx, userId);
  if (user) await ctx.db.patch(user._id, { matchesPlayed: (user.matchesPlayed ?? 0) + 1 });
}
