'use client';

import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import { SignOutButton } from '@clerk/nextjs';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LEVELS, XP_PER_PROBLEM, WEEKDAYS, weekdayIndex, levelOf } from '@/lib/progress';
import { startOfLocalDay } from '@/lib/streak';
import NightSteps from '../NightSteps';
import TextFx from '../motion/TextFx';
import Identicon from './Identicon';
import VisitCalendar from './VisitCalendar';
import Achievements from './Achievements';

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
  totalProblems: number;
  /** local day starts the user opened the site */
  visitDays: number[];
};

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
function sinceLabel(ts: number) {
  const dt = new Date(ts);
  return `${MONTHS_GEN[dt.getMonth()]} ${dt.getFullYear()}`;
}

function Tile({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="border border-line-strong bg-surface p-5">
      <span className="num block text-[40px] leading-none md:text-[52px]">{value}</span>
      <span className="mt-3 block text-[16px] text-paper/85">{label}</span>
    </div>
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

/** The six steps of the climb, with the line filling up to where you are. */
function Ladder({ xp }: { xp: number }) {
  const level = levelOf(xp);
  return (
    <ol className="-mx-4 flex gap-0 overflow-x-auto px-4 md:mx-0 md:px-0">
      {LEVELS.map((l, i) => {
        const reached = i <= level.index;
        const lineFilled = i < level.index;
        return (
          <li key={l.name} className="flex min-w-[104px] flex-1 flex-col items-center">
            <div className="flex w-full items-center">
              <span aria-hidden className={`h-[2px] flex-1 ${i === 0 ? 'bg-transparent' : lineFilled || reached ? 'bg-paper' : 'bg-line-strong'}`} />
              <span
                className={`num flex h-11 w-11 shrink-0 items-center justify-center border-[1.5px] text-[18px] ${
                  i === level.index
                    ? 'border-signal bg-signal text-ink'
                    : reached
                      ? 'border-paper text-paper'
                      : 'border-line-strong text-paper/85'
                }`}
              >
                {i + 1}
              </span>
              <span aria-hidden className={`h-[2px] flex-1 ${i === LEVELS.length - 1 ? 'bg-transparent' : lineFilled ? 'bg-paper' : 'bg-line-strong'}`} />
            </div>
            <span className={`mt-3 text-center text-[15px] ${reached ? 'font-semibold text-paper' : 'text-paper/85'}`}>{l.name}</span>
            <span className="label mt-1 text-paper/85">{l.at}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** This week, Monday to Sunday: which days you showed up. */
function WeekRow({ visitDays, today }: { visitDays: number[]; today: number }) {
  const visited = new Set(visitDays);
  const monday = today - weekdayIndex(today) * 86_400_000;
  return (
    <ul className="mt-6 grid grid-cols-7 gap-2">
      {WEEKDAYS.map((name, i) => {
        const day = monday + i * 86_400_000;
        const here = visited.has(day);
        const isToday = day === today;
        return (
          <li
            key={name}
            className={`flex flex-col items-center gap-2 border-[1.5px] py-3 ${
              isToday ? 'border-signal' : here ? 'border-paper' : 'border-line-strong'
            } ${here ? 'bg-plum' : 'bg-night'}`}
          >
            <span aria-hidden className={`h-3 w-3 ${here ? 'bg-signal' : 'bg-line-strong'}`} />
            <span className={`text-[15px] ${here ? 'font-semibold text-paper' : 'text-paper/85'}`}>{name}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function ProfileView({ data, children }: { data: ProfileData; children?: ReactNode }) {
  const name = data.username || 'Без имени';
  const xp = data.totalSolved * XP_PER_PROBLEM;
  const level = levelOf(xp);
  const joined = data.joinedAt ? sinceLabel(data.joinedAt) : null;
  const today = startOfLocalDay(Date.now());

  return (
    <>
      <section className="relative overflow-hidden">
        <NightSteps cx={18} cy={38} count={22} parallax ripple />
        <div className="container-apex relative grid gap-10 py-14 md:py-20 lg:grid-cols-12 lg:items-center">
          <div className="rise lg:col-span-3" style={d(0)}>
            <Identicon name={name} className="h-auto w-full max-w-[220px] border border-line-strong" />
          </div>

          <div className="lg:col-span-8 lg:col-start-5">
            <p className="rise text-[16px] text-paper/85" style={d(80)}>
              Уровень {level.index + 1}
              {joined ? ` · с ${joined}` : ''}
            </p>
            <h1 className="rise h-display mt-3 break-words text-[44px] md:text-[72px]" style={d(140)}>
              <TextFx variant="blueprint" delay={150} text={name} />
            </h1>
            <p className="rise mt-4 text-[22px] text-paper" style={d(220)}>
              <span className="accent-word text-[26px]">{level.name}</span>
              {level.next ? (
                <>
                  {' '}— до «{level.next.name}» ещё{' '}
                  <span className="num text-[26px]">{level.toNext}</span> опыта
                </>
              ) : (
                ' — выше некуда'
              )}
            </p>

            <div className="rise mt-5 h-3 max-w-lg bg-line-strong" aria-hidden style={d(300)}>
              <div className="h-full bg-paper" style={{ width: `${Math.round(level.fill * 100)}%` }} />
            </div>

            <div className="rise mt-8 flex flex-col gap-3 sm:flex-row sm:items-center" style={d(380)}>
              <Link href="/problems" className="btn btn-primary arrow-nudge">
                Решать задачи <span className="arrow">→</span>
              </Link>
              <Link href="/arena" className="btn btn-ghost">
                Арена 1 на 1
              </Link>
              <SignOutButton redirectUrl="/">
                <button type="button" className="px-2 py-3 text-[16px] text-paper/85 transition-colors hover:text-paper">
                  Выйти
                </button>
              </SignOutButton>
            </div>
          </div>
        </div>
      </section>

      <div className="container-apex pb-24">
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Tile value={<TextFx variant="odometer" text={String(xp)} />} label="опыт" />
          <Tile value={<TextFx variant="odometer" text={String(data.totalSolved)} />} label="задач решено" />
          <Tile value={<TextFx variant="odometer" text={String(data.currentStreak)} />} label="дней подряд" />
          <Tile value={<TextFx variant="odometer" text={String(data.visitDays.length)} />} label="дней на сайте" />
        </dl>

        <section className="mt-16">
          <h2 data-reveal className="h-section text-[28px] md:text-[36px]">
            Ваш <span className="accent-word">подъём</span>
          </h2>
          <div className="mt-8">
            <Ladder xp={xp} />
          </div>
        </section>

        <section className="mt-16">
          <h2 data-reveal className="h-section text-[28px] md:text-[36px]">Эта неделя</h2>
          <WeekRow visitDays={data.visitDays} today={today} />
        </section>

        <Tabs defaultValue="journal" className="mt-16 gap-8">
          <TabsList>
            <TabsTrigger value="journal">Журнал</TabsTrigger>
            <TabsTrigger value="awards">Достижения</TabsTrigger>
          </TabsList>

          <TabsContent value="journal">
            <section>
              <h2 className="h-section text-[24px] md:text-[28px]">Дни на сайте</h2>
              <div className="mt-6">
                <VisitCalendar days={data.visitDays} today={today} />
              </div>
            </section>

            <div className="mt-16 grid gap-10 lg:grid-cols-3">
              <section data-reveal className="border border-line-strong bg-surface p-6">
                <h2 className="h-section text-[22px]">Арена · 1 на 1</h2>
                <p className="mt-4 flex items-baseline gap-3">
                  <span className="num text-[64px]">
                    <TextFx variant="odometer" text={String(data.arena.wins)} />
                  </span>
                  <span className="text-paper/85">
                    {data.arena.wins === 1 ? 'победа' : data.arena.wins > 1 && data.arena.wins < 5 ? 'победы' : 'побед'} из{' '}
                    {data.arena.totalMatches}
                  </span>
                </p>
                <div className="mt-4 h-2 bg-line-strong" aria-hidden>
                  <div className="h-full bg-paper" style={{ width: `${data.arena.winRate}%` }} />
                </div>
                <p className="mt-3 text-[15px] text-paper/85">
                  {data.arena.winRate}% побед · сдался {data.arena.forfeits}
                </p>
                <Link href="/arena" className="arrow-nudge mt-6 inline-block text-[16px] text-paper">
                  Сыграть матч <span className="arrow">→</span>
                </Link>
              </section>

              <section data-reveal style={d(100)}>
                <h2 className="h-section text-[22px]">Отправки</h2>
                <Rows
                  rows={[
                    { k: 'Всего', v: data.totalSubmissions },
                    { k: 'Верных', v: data.correctSubmissions },
                    { k: 'Верных отправок', v: `${data.successRate}%` },
                    { k: 'Среднее время', v: `${data.averageTime} с` },
                    { k: 'Лучшее время', v: data.bestTime ? `${data.bestTime} с` : '—' },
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
          </TabsContent>

          <TabsContent value="awards">
            <Achievements data={data} />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
