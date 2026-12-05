'use client';

import { useEffect, useState } from 'react';

function parts(target: number, now: number) {
  const ms = Math.max(0, target - now);
  const min = Math.floor(ms / 60000);
  return { d: Math.floor(min / 1440), h: Math.floor((min % 1440) / 60), m: min % 60, done: ms === 0 };
}

const pad = (n: number) => String(n).padStart(2, '0');

export default function Countdown({ to, size = 'md' }: { to: string; size?: 'md' | 'lg' }) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);

  const p = now == null ? null : parts(target, now);
  const cells = [
    { v: p ? pad(p.d) : '––', l: 'дн' },
    { v: p ? pad(p.h) : '––', l: 'ч' },
    { v: p ? pad(p.m) : '––', l: 'мин' },
  ];
  const big = size === 'lg' ? 'text-[56px] md:text-[72px]' : 'text-[40px] md:text-[48px]';

  return (
    <div className="flex gap-6 md:gap-8" role="timer" aria-label={p ? `${p.d} дн ${p.h} ч ${p.m} мин` : 'Отсчёт'}>
      {cells.map((c) => (
        <div key={c.l}>
          <div className={`num text-paper ${big}`}>{c.v}</div>
          <div className="label mt-2 text-paper/85">{c.l}</div>
        </div>
      ))}
    </div>
  );
}
