import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

// Simple per-user rate limiter. State lives in the memory of each server
// instance, so it is a soft limit: it stops spam and accidental loops, not a
// determined attacker spread across many instances.
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export const LIMITS = {
  run: { limit: 20, windowMs: 60_000 },   // single runs per minute
  test: { limit: 6, windowMs: 60_000 },   // full test submissions per minute
  ai: { limit: 5, windowMs: 10 * 60_000 }, // AI requests per 10 minutes
} as const;

export const MAX_CODE_LENGTH = 50_000;
export const MAX_STDIN_LENGTH = 100_000;
export const MAX_TEST_CASES = 20;

export function errorResponse(status: number, error: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ error, ...extra }, { status });
}

async function clientKey(req: NextRequest): Promise<string> {
  try {
    const { userId } = await auth();
    if (userId) return `u:${userId}`;
  } catch {
    // auth unavailable: fall back to IP
  }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
  return `ip:${ip}`;
}

/** Returns a 429 response when the caller is over the limit, otherwise null. */
export async function rateLimit(
  req: NextRequest,
  name: keyof typeof LIMITS,
  extra: Record<string, unknown> = {},
): Promise<NextResponse | null> {
  const { limit, windowMs } = LIMITS[name];
  const key = `${name}:${await clientKey(req)}`;
  const now = Date.now();

  if (buckets.size > 10_000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }
  if (bucket.count >= limit) {
    const retryAfter = Math.ceil((bucket.resetAt - now) / 1000);
    const res = errorResponse(
      429,
      `Too many requests. Please wait ${retryAfter} seconds and try again.`,
      { retryAfter, ...extra },
    );
    res.headers.set('Retry-After', String(retryAfter));
    return res;
  }
  bucket.count++;
  return null;
}

/** Reads JSON body; returns null if it is not valid JSON. */
export async function readJson<T>(req: NextRequest): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}
