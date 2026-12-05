'use client';

import { useEffect, useRef } from 'react';
import { calendarWeeks, WEEKDAYS } from '@/lib/progress';

const MONTHS = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const WEEKS = 53; // a full year, as on GitHub

/** Days you opened the site, a square per day, like a contribution graph. */
export default function VisitCalendar({ days, today }: { days: number[]; today: number }) {
  const visited = new Set(days);
  const weeks = calendarWeeks(today, WEEKS);
  const box = useRef<HTMLDivElement>(null);

  // Narrow screens scroll: start at today, not a year ago.
  useEffect(() => {
    if (box.current) box.current.scrollLeft = box.current.scrollWidth;
  }, []);

  // A month label sits above the first week that starts a new month.
  const labels = weeks.map((week, i) => {
    const first = week.find((d) => d !== null);
    if (first === undefined || first === null) return null;
    const prev = weeks[i - 1]?.find((d) => d !== null);
    const month = new Date(first).getMonth();
    if (i > 0 && prev != null && new Date(prev).getMonth() === month) return null;
    return MONTHS[month];
  });

  return (
    <div ref={box} tabIndex={0} role="group" aria-label="Календарь посещений" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <div className="inline-grid grid-flow-col gap-[3px]" style={{ gridTemplateRows: 'auto repeat(7, 1fr)' }}>
        {/* day-of-week column */}
        <span />
        {WEEKDAYS.map((d, i) => (
          <span key={d} className="pr-2 text-[14px] leading-[14px] text-paper/85">
            {i % 2 === 1 ? d : ''}
          </span>
        ))}

        {weeks.map((week, w) => (
          <Week key={w} label={labels[w]} week={week} visited={visited} today={today} />
        ))}
      </div>
    </div>
  );
}

function Week({
  label,
  week,
  visited,
  today,
}: {
  label: string | null;
  week: (number | null)[];
  visited: Set<number>;
  today: number;
}) {
  return (
    <>
      <span className="h-5 text-[14px] text-paper/85">{label}</span>
      {week.map((dayStart, d) => {
        if (dayStart === null) return <span key={d} className="h-[18px] w-[18px]" />;
        const here = visited.has(dayStart);
        const isToday = dayStart === today;
        return (
          <span
            key={d}
            title={`${new Date(dayStart).toLocaleDateString('ru-RU')}${here ? ' — был здесь' : ''}`}
            className={`h-[18px] w-[18px] ${here ? 'bg-signal' : 'bg-line-strong'} ${isToday ? 'outline outline-1 outline-paper' : ''}`}
          />
        );
      })}
    </>
  );
}
