import Link from 'next/link';
import { LINKS } from '@/lib/apex/content';
import type { CSSProperties } from 'react';

const STEPS = [
  {
    n: '01',
    title: 'Аккаунт',
    text: 'Регистрация на сайте за минуту: почта, Google или GitHub.',
    href: '/dashboard',
    cta: 'Создать аккаунт',
  },
  {
    n: '02',
    title: 'Команда',
    text: 'Найдите напарников в чате участников: 2–4 человека.',
    href: LINKS.telegramChat,
    cta: 'В чат',
  },
  {
    n: '03',
    title: 'Заявка',
    text: 'Подайте заявку, когда откроется регистрация на хакатон.',
    href: LINKS.telegramChannel,
    cta: 'Следить за анонсом',
  },
  {
    n: '04',
    title: 'Онлайн-этап',
    text: 'Отборочное задание из дома. Лучшие команды проходят дальше.',
    href: '#hackathon',
    cta: 'Как проходит',
  },
  {
    n: '05',
    title: 'Офлайн-этап',
    text: '24 часа на площадке и демо перед жюри. Это и есть вершина.',
    href: '#hackathon',
    cta: 'Подробнее',
    peak: true,
  },
];

// the route climbs from left to right; one marker per step
// one marker above each of the five columns (column width = 960 / 5)
const PTS = [
  [10, 112],
  [202, 90],
  [394, 66],
  [586, 42],
  [778, 14],
];

/** "Путь участника": five steps drawn as a climb, the line draws itself when the block enters the screen. */
export default function NewbieRoute() {
  const d = PTS.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  return (
    <div data-draw>
      <svg viewBox="0 0 960 124" className="hidden h-auto w-full md:block" aria-hidden overflow="visible">
        <path d={d} pathLength={1} className="draw" fill="none" stroke="#0A0A0A" strokeWidth={2} />
        {PTS.map(([x, y], i) =>
          i === PTS.length - 1 ? (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={9}
              fill="#E3120B"
              className="pop"
              style={{ '--d': `${300 + i * 260}ms` } as CSSProperties}
            />
          ) : (
            <path
              key={i}
              d={`M${x} ${y - 9} L${x + 8} ${y + 6} L${x - 8} ${y + 6} Z`}
              fill="#0A0A0A"
              className="pop"
              style={{ '--d': `${300 + i * 260}ms` } as CSSProperties}
            />
          ),
        )}
      </svg>
      <ol className="mt-6 grid gap-0 border-t border-ink/15 md:mt-8 md:grid-cols-5 md:border-t-0">
        {STEPS.map((s, i) => (
          <li
            key={s.n}
            data-reveal
            style={{ '--d': `${200 + i * 120}ms` } as CSSProperties}
            className="flex flex-col border-b border-ink/15 py-6 md:border-b-0 md:border-l md:px-5 md:py-2 md:first:border-l-0 md:first:pl-0"
          >
            <span className="label flex items-center gap-2 text-ink/80">
              <span aria-hidden className={s.peak ? 'h-2 w-2 rounded-full bg-signal' : 'text-[9px] text-ink'}>
                {s.peak ? '' : '▲'}
              </span>
              {s.n}
            </span>
            <p className="h-section mt-3 text-[22px] text-ink">{s.title}</p>
            <p className="mt-2 flex-1 text-[15px] leading-[22px] text-ink/85">{s.text}</p>
            <Link href={s.href} className="arrow-nudge label mt-4 text-ink hover:text-ink/85">
              {s.cta} <span className="arrow">→</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
