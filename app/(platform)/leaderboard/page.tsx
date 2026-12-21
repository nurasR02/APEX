'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import TextFx from '@/components/apex/motion/TextFx';

const HOW = [
  { n: '01', title: 'Сыграйте матч', text: '1 на 1, одна задача на двоих.' },
  { n: '02', title: 'Решите первым', text: 'Побеждает тот, кто первым пройдёт все тесты.' },
  { n: '03', title: 'Поднимайтесь', text: 'Больше побед — выше в табло.' },
];

export default function LeaderboardPage() {
  const leaderboard = useQuery(api.matches.getLeaderboard);

  return (
    <div className="container-apex pb-24 pt-12 md:pt-16">
      {/* Header */}
      <p className="label text-mist">Арена · топ-20</p>
      <h1 className="h-display mt-4 text-[40px] md:text-[64px]">
        <TextFx variant="glitch" text="Табло" />{' '}
        <TextFx variant="glitch" delay={250} className="accent-word" text="арены" />
      </h1>
      <p className="mt-4 max-w-xl text-[17px] leading-[26px] text-mist">Места — по числу побед в матчах 1 на 1.</p>

      {/* Leaderboard */}
      <div className="mt-12">
        <div className="label hidden grid-cols-[56px_1fr_100px_100px_100px] gap-6 border-b border-line pb-3 text-mist md:grid">
          <span>Место</span>
          <span>Игрок</span>
          <span className="text-right">Победы</span>
          <span className="text-right">% побед</span>
          <span className="text-right">Матчи</span>
        </div>
        {leaderboard === undefined ? (
          <p className="label py-10 text-mist">Загружаю табло…</p>
        ) : leaderboard.length > 0 ? (
          <ol>
            {leaderboard.map((player, index) => (
              <li
                key={player.userId}
                className="grid grid-cols-[40px_1fr_auto] items-center gap-x-4 gap-y-1 border-b border-line py-4 md:grid-cols-[56px_1fr_100px_100px_100px] md:gap-6"
              >
                <span className="label flex items-center gap-2 text-mist">
                  {index === 0 ? (
                    <>
                      <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-signal" />
                      <span className="text-signal">01</span>
                    </>
                  ) : (
                    String(index + 1).padStart(2, '0')
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[17px] font-semibold text-paper">{player.username}</span>
                  <span className="label mt-1 block text-mist">
                    С {player.joinedAt ? new Date(player.joinedAt).toLocaleDateString('ru-RU') : '—'}
                  </span>
                </span>
                <span className="text-right">
                  <span className="num text-[28px] md:text-[32px]">{player.wins}</span>
                  <span className="label block text-mist md:hidden">побед</span>
                </span>
                <span className="label col-start-2 text-mist md:col-start-auto md:text-right md:text-[15px] md:normal-case md:tracking-normal md:text-paper md:font-sans">
                  <span className="md:hidden">Побед: </span>
                  {player.winRate}%
                </span>
                <span className="label col-start-2 text-mist md:col-start-auto md:text-right md:text-[15px] md:normal-case md:tracking-normal md:text-paper md:font-sans">
                  <span className="md:hidden">Матчей: </span>
                  {player.totalMatches}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <div className="border-b border-line py-12">
            <p className="h-section text-[24px]">Табло пока пустое</p>
            <p className="mt-2 text-mist">Сыграйте первый матч — и займите первую строку.</p>
          </div>
        )}
      </div>

      {/* How to rank up */}
      <section className="mt-16">
        <h2 className="h-section text-[26px] md:text-[32px]">Как подняться</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {HOW.map((h) => (
            <li key={h.n} className="border-t border-line pt-6">
              <span className="label flex items-center gap-3 text-mist">
                <span aria-hidden className="text-[10px] text-paper">▲</span>
                {h.n}
              </span>
              <p className="h-section mt-4 text-[22px]">{h.title}</p>
              <p className="mt-2 text-mist">{h.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Actions */}
      <div className="mt-16 flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="outline">
          <Link href="/arena">Играть на арене →</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/dashboard">В профиль</Link>
        </Button>
      </div>
    </div>
  );
}
