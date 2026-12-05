'use client';

import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import { SignOutButton } from '@clerk/nextjs';
import NightSteps from '../NightSteps';
import Relief from '../Relief';
import TextFx from '../motion/TextFx';

/** Camps on the way up: how many solved problems each one needs. */
export const CAMPS = [
  { at: 0, name: 'Подножие' },
  { at: 3, name: 'Лагерь 1' },
  { at: 6, name: 'Лагерь 2' },
  { at: 9, name: 'Штурм' },
  { at: 12, name: 'Вершина' },
];
const METERS_PER_PROBLEM = 100;

export type ProfileData = {
  username?: string;
  joinedAt?: number;
  totalSolved: number;
  currentStreak: number;
  successRate: number;
  bestTime?: number;
  totalSubmissions: number;
  correctSubmissions: number;
  averageTime: number;
  arena: { totalMatches: number; wins: number; winRate: number; forfeits: number };
  /** correct submissions, any order: used to draw the climb */
  solves: { problemId: string; submittedAt: number }[];
  totalProblems: number;
};

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
/** "октября 2026" — month in the genitive, as in "с октября" */
function sinceLabel(ts: number) {
  const dt = new Date(ts);
  return `${MONTHS_GEN[dt.getMonth()]} ${dt.getFullYear()}`;
}

function campOf(solved: number) {
  let i = 0;
  CAMPS.forEach((c, k) => {
    if (solved >= c.at) i = k;
  });
  return i;
}

/** The personal climb: one point per first solve of a problem, camps as markers, the current point is the peak. */
function Climb({ solves }: { solves: ProfileData['solves'] }) {
  const firsts: number[] = [];
  const seen = new Set<string>();
  [...solves]
    .sort((a, b) => a.submittedAt - b.submittedAt)
    .forEach((s) => {
      if (!seen.has(s.problemId)) {
        seen.add(s.problemId);
        firsts.push(s.submittedAt);
      }
    });

  const W = 1200;
  const GUTTER = 190; // camp names live on the right, clear of the line
  const H = 280;
  const top = 40;
  const bottom = 40;
  const maxY = Math.max(CAMPS[CAMPS.length - 1].at, firsts.length);
  const n = firsts.length;
  const x = (i: number) => 16 + (n === 0 ? 0 : (i / n) * (W - GUTTER - 40));
  const y = (v: number) => H - bottom - (v / maxY) * (H - top - bottom);
  const pts = [[x(0), y(0)], ...firsts.map((_, i) => [x(i + 1), y(i + 1)])];
  const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0]} ${H - bottom} L${x(0)} ${H - bottom} Z`;

  return (
    <figure data-draw className="w-full">
      <div tabIndex={0} role="region" aria-label="График подъёма, прокручивается вбок" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:overflow-visible md:px-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[720px]" role="img" aria-label={`Подъём: ${n} решённых задач`}>
        {CAMPS.map((c) => (
          <g key={c.name}>
            <line x1={0} x2={W - GUTTER + 10} y1={y(c.at)} y2={y(c.at)} stroke="#F2EFEA" strokeOpacity={c.at ? 0.1 : 0.22} strokeDasharray={c.at ? '4 6' : undefined} />
            <text x={W - GUTTER + 24} y={y(c.at) + 4} fill={n >= c.at ? '#F2EFEA' : '#8E8296'} fontSize={13} style={{ fontFamily: 'var(--font-anonymous)', letterSpacing: '0.14em' }}>
              {c.name.toUpperCase()} · {c.at * METERS_PER_PROBLEM}
            </text>
          </g>
        ))}
        {n > 0 && (
          <>
            <path d={area} fill="#2B0D19" className="grow" />
            <path d={line} pathLength={1} className="draw" fill="none" stroke="#F2EFEA" strokeWidth={2} strokeLinejoin="round" />
            {pts.slice(1, -1).map(([px, py], i) => (
              <path key={i} className="pop" style={d(200 + (i / n) * 1400)} d={`M${px} ${py - 6} L${px + 5} ${py + 4} L${px - 5} ${py + 4} Z`} fill="#F2EFEA" />
            ))}
            <circle className="pop" style={d(1600)} cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={8} fill="#E3120B" />
          </>
        )}
      </svg>
      </div>
    </figure>
  );
}

function Rows({ rows }: { rows: { k: string; v: ReactNode }[] }) {
  return (
    <dl className="mt-4 border-t border-line">
      {rows.map((r) => (
        <div key={r.k} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
          <dt className="text-[15px] text-paper/85">{r.k}</dt>
          <dd className="truncate text-right text-[15px] font-semibold text-paper">{r.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Profile as a personal mountain: initial in relief, altitude and camps, the climb, then the numbers. */
export default function ProfileView({ data, children }: { data: ProfileData; children?: ReactNode }) {
  const name = data.username || 'Без имени';
  const initial = (name.trim()[0] || 'A').toUpperCase();
  const camp = campOf(data.totalSolved);
  const next = CAMPS[camp + 1];
  const altitude = data.totalSolved * METERS_PER_PROBLEM;
  const left = next ? next.at - data.totalSolved : 0;
  const joined = data.joinedAt ? sinceLabel(data.joinedAt) : null;

  return (
    <>
      {/* Hero: your letter in relief — one mountain, yours */}
      <section className="relative overflow-hidden">
        <NightSteps cx={18} cy={38} count={22} parallax ripple />
        <div className="container-apex relative grid gap-10 py-14 md:py-20 lg:grid-cols-12 lg:items-center">
          <div className="rise lg:col-span-4" style={d(0)}>
            <Relief text={initial} className="h-auto w-full max-w-[260px]" title={`Символ ${name}`} />
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <p className="rise label text-paper/85" style={d(80)}>
              Профиль{joined ? ` · с ${joined}` : ''}
            </p>
            <h1 className="rise h-display mt-4 break-words text-[44px] md:text-[72px]" style={d(140)}>
              <TextFx variant="blueprint" delay={150} text={name} />
            </h1>
            <p className="rise mt-4 text-[20px] text-paper/90" style={d(220)}>
              Высота{' '}
              <span className="num text-[28px]">
                <TextFx variant="odometer" delay={300} text={altitude.toLocaleString('ru-RU')} />
              </span>{' '}
              м ·{' '}
              <span className="accent-word text-[24px]">{CAMPS[camp].name}</span>
            </p>

            {/* progress to the next camp, in steps */}
            <div className="rise mt-6 max-w-lg" style={d(300)}>
              <div className="grid grid-cols-12 gap-1" aria-hidden>
                {Array.from({ length: data.totalProblems }, (_, i) => (
                  <span key={i} className={`h-3 ${i < data.totalSolved ? 'bg-paper' : 'bg-line-strong'}`} />
                ))}
              </div>
              <p className="label mt-3 text-paper/80">
                {next ? `До «${next.name}» — ${left} ${left === 1 ? 'задача' : left < 5 ? 'задачи' : 'задач'}` : 'Вершина взята. Все задачи решены.'}
              </p>
            </div>

            <div className="rise mt-8 flex flex-col gap-3 sm:flex-row sm:items-center" style={d(380)}>
              <Link href="/problems" className="btn btn-primary arrow-nudge">
                Решать задачи <span className="arrow">→</span>
              </Link>
              <Link href="/arena" className="btn btn-ghost">
                Арена 1 на 1
              </Link>
              <SignOutButton redirectUrl="/">
                <button type="button" className="label px-2 py-3 text-paper/85 transition-colors hover:text-paper">
                  Выйти
                </button>
              </SignOutButton>
            </div>
          </div>
        </div>
      </section>

      <div className="container-apex pb-24">
        {/* Numbers */}
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 pt-14 lg:grid-cols-4">
          {[
            { n: data.totalSolved, suffix: '', l: 'задач решено' },
            { n: data.currentStreak, suffix: '', l: 'дней подряд' },
            { n: data.successRate, suffix: '%', l: 'верных отправок' },
            { n: data.bestTime ?? 0, suffix: data.bestTime ? ' с' : '', l: 'лучшее время', empty: !data.bestTime },
          ].map((s, i) => (
            <div key={s.l} data-reveal style={d(i * 100)} className="border-t border-line pt-6">
              <dt className="sr-only">{s.l}</dt>
              <dd>
                {s.empty ? (
                  <span className="num block text-[56px] md:text-[80px]">—</span>
                ) : (
                  <span className="num block text-[56px] md:text-[80px]">
                    <TextFx variant="odometer" delay={i * 100} text={String(s.n)} />
                    {s.suffix}
                  </span>
                )}
                <span className="mt-3 block text-paper/80">{s.l}</span>
              </dd>
            </div>
          ))}
        </dl>

        {/* The climb */}
        <section className="mt-20">
          <p data-reveal className="label text-paper/85">
            Ваш подъём
          </p>
          <h2 data-reveal style={d(80)} className="h-section mt-3 text-[32px] md:text-[44px]">
            Каждая задача — <span className="accent-word">шаг вверх</span>
          </h2>
          <div className="mt-8">
            {data.totalSolved > 0 ? (
              <Climb solves={data.solves} />
            ) : (
              <div data-reveal className="border border-dashed border-line-strong p-8">
                <p className="h-section text-[24px]">Первая задача — первый шаг</p>
                <p className="mt-2 text-paper/80">Решите «Sleep In» — здесь появится ваш подъём.</p>
                <Link href="/problem?id=sleep-in" className="btn btn-ghost arrow-nudge mt-6">
                  Решить <span className="arrow">→</span>
                </Link>
              </div>
            )}
          </div>
          <ol className="mt-8 grid grid-cols-1 gap-px bg-line sm:grid-cols-5">
            {CAMPS.map((c, i) => {
              const reached = data.totalSolved >= c.at;
              const here = i === camp;
              return (
                <li key={c.name} data-reveal style={d(i * 90)} className={`p-4 ${here ? 'bg-plum' : 'bg-night'}`}>
                  <span className="label flex items-center gap-2 text-paper/85">
                    <span aria-hidden className={i === CAMPS.length - 1 ? `h-2 w-2 rounded-full ${reached ? 'bg-signal' : 'bg-mist'}` : `text-[9px] ${reached ? 'text-paper' : 'text-paper/85'}`}>
                      {i === CAMPS.length - 1 ? '' : '▲'}
                    </span>
                    {c.at * METERS_PER_PROBLEM} м
                  </span>
                  <p className={`mt-2 text-[16px] font-semibold ${reached ? 'text-paper' : 'text-paper/85'}`}>{c.name}</p>
                  {here && <p className="label mt-1 text-paper/80">Вы здесь</p>}
                </li>
              );
            })}
          </ol>
        </section>

        {/* Details */}
        <div className="mt-20 grid gap-10 lg:grid-cols-3">
          <section data-reveal className="border border-line-strong bg-surface p-6">
            <p className="label text-paper/85">Арена · 1 на 1</p>
            <p className="mt-4 flex items-baseline gap-3">
              <span className="num text-[64px]">
                <TextFx variant="odometer" text={String(data.arena.wins)} />
              </span>
              <span className="text-paper/80">
                {data.arena.wins === 1 ? 'победа' : data.arena.wins > 1 && data.arena.wins < 5 ? 'победы' : 'побед'} из {data.arena.totalMatches}
              </span>
            </p>
            <div className="mt-4 h-2 bg-line-strong" aria-hidden>
              <div className="h-full bg-paper" style={{ width: `${data.arena.winRate}%` }} />
            </div>
            <p className="label mt-3 text-paper/80">
              {data.arena.winRate}% побед · сдался {data.arena.forfeits}
            </p>
            <Link href="/arena" className="arrow-nudge label mt-6 inline-block text-paper">
              Сыграть матч <span className="arrow">→</span>
            </Link>
          </section>
          <section data-reveal style={d(100)}>
            <h2 className="h-section text-[22px]">Отправки</h2>
            <Rows
              rows={[
                { k: 'Всего', v: data.totalSubmissions },
                { k: 'Верных', v: data.correctSubmissions },
                { k: 'Среднее время', v: `${data.averageTime} с` },
              ]}
            />
          </section>
          <section data-reveal style={d(200)}>
            <h2 className="h-section text-[22px]">Аккаунт</h2>
            <Rows
              rows={[
                { k: 'Имя', v: name },
                { k: 'С нами с', v: data.joinedAt ? new Date(data.joinedAt).toLocaleDateString('ru-RU') : '—' },
                { k: 'Задач в тренажёре', v: data.totalProblems },
              ]}
            />
          </section>
        </div>

        {children}
      </div>
    </>
  );
}
