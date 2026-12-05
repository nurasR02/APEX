'use client';

import { useEffect, useState } from 'react';
import { useInView } from './useInView';

// commits at the start of the clip → at the end (the night goes on)
const TEAMS = [
  { name: 'Team Kyran', from: 296, to: 412 },
  { name: 'Null & Void', from: 248, to: 356 },
  { name: 'Steppe AI', from: 171, to: 251 },
];
const TOTAL = { from: 1112, to: 1284 };
const RUN = 5; // seconds of growth, then a pause and a replay

const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);

/** The live board during the offline final, in miniature: commits grow, the leader holds the red dot. */
export default function BoardDemo() {
  const { ref, inView, reduced } = useInView<HTMLDivElement>();
  const [k, setK] = useState(0);

  useEffect(() => {
    if (reduced) {
      setK(1);
      return;
    }
    if (!inView) return;
    let raf = 0;
    let t0 = performance.now();
    const tick = (now: number) => {
      const s = (now - t0) / 1000;
      if (s > RUN + 3) t0 = now;
      setK(easeOut(Math.min(1, s / RUN)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced]);

  const v = (a: number, b: number) => Math.round(a + (b - a) * k);
  const rows = TEAMS.map((t) => ({ ...t, now: v(t.from, t.to) }));
  const max = Math.max(...rows.map((r) => r.now));
  const hour = 17 + Math.round(k);

  return (
    <div
      ref={ref}
      className="border border-line-strong bg-night p-6 md:p-8"
      role="img"
      aria-label="Пример табло во время финала: 1284 коммита за ночь, лидирует Team Kyran"
    >
      <div className="flex items-center justify-between">
        <span className="chip chip-muted">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-paper" /> Live
        </span>
        <span className="label text-paper/85">Час {hour} из 24</span>
      </div>
      <p className="num mt-6 text-[56px] tabular-nums md:text-[72px]">
        {v(TOTAL.from, TOTAL.to).toLocaleString('ru-RU')}
      </p>
      <p className="mt-1 text-paper/85">коммитов за ночь</p>
      <ol className="mt-8 space-y-5">
        {rows.map((r, i) => (
          <li key={r.name}>
            <div className="flex items-baseline justify-between">
              <span className="flex items-center gap-2 text-[16px] font-semibold">
                <span className="label w-6 text-paper/85">{String(i + 1).padStart(2, '0')}</span>
                {i === 0 && <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-signal" />}
                {r.name}
              </span>
              <span className="label tabular-nums text-paper/80">{r.now} ком.</span>
            </div>
            <div className="mt-2 h-2 bg-line-strong">
              <div
                className={`h-full ${i === 0 ? 'bg-paper' : 'bg-paper/60'}`}
                style={{ width: `${(r.now / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
