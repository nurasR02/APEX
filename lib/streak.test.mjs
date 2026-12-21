// node --test lib/streak.test.mjs   (compile first: see "npm test")
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextStreak, startOfLocalDay, TZ_OFFSET_MS } from '../.test-build/streak.js';

const day = 86_400_000;
/** A local wall-clock time in the audience's zone, as a UTC timestamp. */
const local = (iso) => Date.parse(`${iso}Z`) - TZ_OFFSET_MS;

test('first ever practice starts the streak at 1', () => {
  assert.deepEqual(nextStreak(0, undefined, local('2026-12-05T15:00:00')), {
    currentStreak: 1,
    lastStreakUpdate: startOfLocalDay(local('2026-12-05T15:00:00')),
  });
});

test('a second practice the same day changes nothing', () => {
  const today = startOfLocalDay(local('2026-12-05T15:00:00'));
  assert.equal(nextStreak(1, today, local('2026-12-05T23:30:00')), null);
});

test('practising the next day continues the streak', () => {
  const yesterday = startOfLocalDay(local('2026-12-05T15:00:00'));
  assert.equal(nextStreak(3, yesterday, local('2026-12-06T09:00:00')).currentStreak, 4);
});

test('missing a day resets the streak to 1', () => {
  const twoDaysAgo = startOfLocalDay(local('2026-12-04T15:00:00'));
  assert.equal(nextStreak(9, twoDaysAgo, local('2026-12-06T09:00:00')).currentStreak, 1);
});

test('late-night practice counts as the local day, not the UTC day', () => {
  // 02:00 local on the 6th is 20:00 UTC on the 5th. Counting in UTC put this
  // on the 5th and silently dropped the day.
  const fifth = startOfLocalDay(local('2026-12-05T10:00:00'));
  const lateNight = local('2026-12-06T02:00:00');
  assert.ok(new Date(lateNight).getUTCDate() === 5, 'the test case really does straddle UTC midnight');
  assert.equal(nextStreak(2, fifth, lateNight).currentStreak, 3);
});

test('a daylight-free zone still lands on exact day boundaries', () => {
  const start = startOfLocalDay(local('2026-12-05T00:00:00'));
  assert.equal(startOfLocalDay(local('2026-12-05T23:59:59')), start);
  assert.equal(startOfLocalDay(local('2026-12-06T00:00:00')), start + day);
});
