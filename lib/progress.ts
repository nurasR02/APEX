import { startOfLocalDay } from './streak';

/**
 * Levels on the climb. One solved problem is 100 experience, so the steps land
 * on 0 / 1 / 3 / 7 / 15 / 30 problems. Names are the brandbook's camps.
 */
export const LEVELS = [
  { at: 0, name: 'Подножие' },
  { at: 100, name: 'Лагерь 1' },
  { at: 300, name: 'Лагерь 2' },
  { at: 700, name: 'Штурм' },
  { at: 1500, name: 'Гребень' },
  { at: 3000, name: 'Вершина' },
] as const;

export const XP_PER_PROBLEM = 100;

export function levelOf(xp: number) {
  let index = 0;
  LEVELS.forEach((l, i) => {
    if (xp >= l.at) index = i;
  });
  const next = LEVELS[index + 1];
  return {
    index,
    name: LEVELS[index].name,
    next: next ?? null,
    toNext: next ? next.at - xp : 0,
    // how far along the current step, 0..1
    fill: next ? (xp - LEVELS[index].at) / (next.at - LEVELS[index].at) : 1,
  };
}

/** Days of the week as the calendar shows them, Monday first. */
export const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] as const;

/** 0 = Monday … 6 = Sunday, for a local day. */
export function weekdayIndex(dayStart: number): number {
  return (new Date(startOfLocalDay(dayStart) + 12 * 3600_000).getUTCDay() + 6) % 7;
}

export type CalendarWeek = (number | null)[];

/**
 * The GitHub-style grid: whole weeks, Monday at the top, oldest week first,
 * ending on the week that holds `today`. Each cell is a local day start, or
 * null for the padding before the first Monday.
 */
export function calendarWeeks(today: number, weeks: number): CalendarWeek[] {
  const day = 86_400_000;
  const end = startOfLocalDay(today);
  const lastMonday = end - weekdayIndex(end) * day;
  const out: CalendarWeek[] = [];
  for (let w = weeks - 1; w >= 0; w--) {
    const monday = lastMonday - w * day * 7;
    out.push(Array.from({ length: 7 }, (_, d) => (monday + d * day <= end ? monday + d * day : null)));
  }
  return out;
}
