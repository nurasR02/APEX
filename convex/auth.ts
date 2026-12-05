import type { QueryCtx, MutationCtx } from './_generated/server';

/**
 * The Clerk user id of the caller. Every function must use this instead of a
 * userId argument: Convex functions are a public API, so an argument is just
 * whatever the caller typed.
 */
export async function requireUserId(ctx: QueryCtx | MutationCtx): Promise<string> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error('Not signed in.');
  return identity.subject;
}

/**
 * Trusted server-to-Convex calls (the judging route records submissions, so the
 * browser cannot claim its own answers are correct). Both sides read the same
 * value: CONVEX_SUBMIT_SECRET in Vercel and in the Convex dashboard.
 */
export function requireServerSecret(secret: string | undefined) {
  const expected = process.env.CONVEX_SUBMIT_SECRET;
  if (!expected) throw new Error('CONVEX_SUBMIT_SECRET is not set on the Convex deployment.');
  if (secret !== expected) throw new Error('This call must come from the server.');
}
