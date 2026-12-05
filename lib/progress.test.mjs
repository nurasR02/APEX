import test from 'node:test';
import assert from 'node:assert/strict';
import { levelOf, calendarWeeks, weekdayIndex, WEEKDAYS } from '../.test-build/progress.js';
import { startOfLocalDay, TZ_OFFSET_MS } from '../.test-build/streak.js';

const day = 86_400_000;
const local = (iso) => Date.parse(`${iso}Z`) - TZ_OFFSET_MS;

test('a brand new account sits on the first level', () => {
  const l = levelOf(0);
  assert.equal(l.index, 0);
  assert.equal(l.name, 'Подножие');
  assert.equal(l.toNext, 100);
});

test('experience exactly on a step counts as that step', () => {
  assert.equal(levelOf(300).name, 'Лагерь 2');
  assert.equal(levelOf(299).name, 'Лагерь 1');
});

test('the top level has no next step and a full bar', () => {
  const l = levelOf(99999);
  assert.equal(l.next, null);
  assert.equal(l.toNext, 0);
  assert.equal(l.fill, 1);
});

test('the bar fills across the current step, never past it', () => {
  assert.equal(levelOf(100).fill, 0);
  assert.equal(levelOf(200).fill, 0.5);
  assert.ok(levelOf(299).fill < 1);
});

test('Monday is index 0 and Sunday is index 6', () => {
  // 2026-12-07 is a Monday, 2026-12-13 the Sunday after it.
  assert.equal(WEEKDAYS[weekdayIndex(local('2026-12-07T10:00:00'))], 'Пн');
  assert.equal(WEEKDAYS[weekdayIndex(local('2026-12-13T10:00:00'))], 'Вс');
});

test('the grid is whole weeks of seven', () => {
  const weeks = calendarWeeks(local('2026-12-05T10:00:00'), 26);
  assert.equal(weeks.length, 26);
  for (const w of weeks) assert.equal(w.length, 7);
});

test('the last week stops at today — no future squares', () => {
  const today = startOfLocalDay(local('2026-12-05T10:00:00')); // a Saturday
  const weeks = calendarWeeks(today, 4);
  const last = weeks[weeks.length - 1];
  assert.equal(last[5], today, 'Saturday is today');
  assert.equal(last[6], null, 'Sunday has not happened yet');
  assert.ok(last.slice(0, 6).every((d) => d !== null));
});

test('a grid ending on a Sunday is completely full', () => {
  const today = startOfLocalDay(local('2026-12-06T10:00:00')); // a Sunday
  const last = calendarWeeks(today, 2).at(-1);
  assert.equal(last[6], today);
  assert.ok(last.every((d) => d !== null));
});

test('days run one after another with no gaps', () => {
  const weeks = calendarWeeks(local('2026-12-05T10:00:00'), 3);
  const days = weeks.flat().filter((d) => d !== null);
  for (let i = 1; i < days.length; i++) assert.equal(days[i] - days[i - 1], day);
});
