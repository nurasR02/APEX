'use client';

import { easeOut, useScrollProgress } from './useScrollProgress';

/**
 * Scene A — the hackathon night in one scroll.
 * Scroll is the clock: 18:00 → 10:00. The sky changes in steps (sunset → night → dawn),
 * the climb draws itself, milestones come and go, at 10:00 the red peak lights up.
 */

const START = 18 * 60; // 18:00
const SPAN = 16 * 60; // until 10:00 next morning

// sky bands, top → horizon. Three moments; in between the sky jumps in steps, never a smooth blend.
const SUNSET = ['#120B18', '#1C0C1A', '#2B0D19', '#3D0D18', '#7A1016', '#CC160E', '#DD5947', '#E49382', '#E9C9BE'];
const NIGHT = ['#05060A', '#05060A', '#09080F', '#09080F', '#0E0913', '#0E0913', '#120B18', '#1C0C1A', '#2B0D19'];
const DAWN = ['#0E0913', '#120B18', '#1C0C1A', '#2B0D19', '#3D0D18', '#7A1016', '#CC160E', '#E17864', '#E9C9BE'];

const MILESTONES = [
  { at: 0, title: 'Старт', text: 'Команды занимают столы, менторы рядом.' },
  { at: 2, title: 'Идея', text: 'Короткая защита у менторов. Идея принята.' },
  { at: 6, title: 'MVP', text: 'Первый работающий билд. Полночь.' },
  { at: 10, title: 'Ночь', text: 'Самый тихий час. Никто не спит.' },
  { at: 13, title: 'Freeze', text: 'Код заморожен. Готовим демо.' },
  { at: 16, title: 'Демо', text: 'Сцена, жюри, вершина.' },
];

// the climb: height per hour of the night (always up overall, small dips)
const HEIGHTS = [0, 0.05, 0.12, 0.16, 0.22, 0.27, 0.36, 0.42, 0.45, 0.43, 0.5, 0.58, 0.66, 0.74, 0.82, 0.9, 1];

function hex(h: string) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a: string, b: string, k: number) {
  const ca = hex(a);
  const cb = hex(b);
  return `rgb(${ca.map((v, i) => Math.round(v + (cb[i] - v) * k)).join(',')})`;
}
/** the sky at progress p: 6 discrete steps between each pair of moments */
function sky(p: number) {
  const q = (k: number) => Math.round(k * 6) / 6;
  if (p < 0.5) return SUNSET.map((c, i) => mix(c, NIGHT[i], q(p / 0.5)));
  return NIGHT.map((c, i) => mix(c, DAWN[i], q((p - 0.5) / 0.5)));
}

const pad = (n: number) => String(n).padStart(2, '0');

export default function NightScene() {
  const { ref, p: raw, reduced } = useScrollProgress<HTMLElement>();
  const p = reduced ? 1 : raw;

  const minutes = START + Math.round((p * SPAN) / 5) * 5;
  const hh = Math.floor(minutes / 60) % 24;
  const mm = minutes % 60;
  const hour = p * 16;
  const current = [...MILESTONES].reverse().find((m) => hour >= m.at - 0.001) ?? MILESTONES[0];
  const done = p > 0.985;
  const commits = Math.round(easeOut(p) * 1284);
  const bands = sky(p);

  // the climb line
  const W = 1200;
  const H = 220;
  const x = (h: number) => 10 + (h / 16) * (W - 20);
  const y = (v: number) => H - 14 - v * (H - 40);
  const line = HEIGHTS.map((v, h) => `${h ? 'L' : 'M'}${x(h).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const hi = Math.min(16, Math.floor(hour));
  const frac = hour - hi;
  const curY = hi < 16 ? HEIGHTS[hi] + (HEIGHTS[hi + 1] - HEIGHTS[hi]) * frac : HEIGHTS[16];

  return (
    <section ref={ref} className="relative h-[270vh]" aria-label="Ночь хакатона: с 18:00 до демо в 10:00">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        {/* stepped sky above, dark ground below (the climb is drawn on the ground) */}
        <div aria-hidden className="absolute inset-x-0 top-0 flex h-[66%] flex-col">
          {bands.map((c, i) => (
            <div key={i} className="flex-1" style={{ background: c }} />
          ))}
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[34%] border-t border-paper/20 bg-night" />

        <div className="container-apex relative flex flex-1 flex-col pt-28 md:pt-32">
          <p className="text-right text-[20px] font-semibold tabular-nums text-paper">
            {commits.toLocaleString('ru-RU')} коммитов
          </p>

          <div className="mt-8 grid gap-6 md:mt-12 md:grid-cols-12 md:items-end">
            <p className="num text-[96px] tabular-nums text-paper md:col-span-6 md:text-[168px]" aria-live="off">
              {pad(hh)}:{pad(mm)}
            </p>
            <div className="md:col-span-6 md:pb-6">
              <p key={current.title} className="rise h-display text-[44px] md:text-[64px]" style={{ ['--intro' as string]: '0ms' }}>
                {current.title === 'Демо' ? (
                  <>
                    <span className="accent-word">Демо</span>.
                  </>
                ) : (
                  current.title
                )}
              </p>
              <p key={`${current.title}-t`} className="rise mt-2 text-[18px] text-paper/85" style={{ ['--intro' as string]: '0ms', ['--d' as string]: '80ms' }}>
                {current.text}
              </p>
            </div>
          </div>

          {/* the climb, drawn up to "now" */}
          <div className="mt-auto pb-8">
            <svg viewBox={`0 0 ${W} ${H}`} className="h-auto max-h-[24svh] w-full" preserveAspectRatio="xMidYMax meet" aria-hidden>
              <path d={line} pathLength={1} fill="none" stroke="#F2EFEA" strokeOpacity={0.2} strokeWidth={2} />
              <path
                d={line}
                pathLength={1}
                fill="none"
                stroke="#F2EFEA"
                strokeWidth={2.5}
                strokeDasharray={1}
                strokeDashoffset={1 - p}
              />
              {MILESTONES.slice(0, -1).map((m) => {
                const reached = hour >= m.at;
                const mx = x(m.at);
                const my = y(HEIGHTS[m.at]);
                return (
                  <g key={m.title}>
                    <path
                      d={`M${mx} ${my - 9} L${mx + 7} ${my + 4} L${mx - 7} ${my + 4} Z`}
                      fill={reached ? '#F2EFEA' : 'none'}
                      stroke="#F2EFEA"
                      strokeWidth={1.5}
                    />
                    <text
                      className={reached ? 'max-md:hidden' : 'hidden'}
                      x={mx}
                      y={my - 18}
                      textAnchor={m.at === 0 ? 'start' : 'middle'}
                      fill="#F2EFEA"
                      fontSize={15}
                      style={{ fontFamily: 'var(--font-anonymous)', fontWeight: 700, letterSpacing: '0.14em' }}
                    >
                      {m.title.toUpperCase()}
                    </text>
                  </g>
                );
              })}
              {/* "now" moves along the line; at 10:00 it becomes the red peak */}
              <circle cx={x(Math.min(16, hour))} cy={y(curY)} r={done ? 10 : 6} fill={done ? '#E3120B' : '#F2EFEA'} />
            </svg>
            <div className="mt-2 flex justify-between">
              {['18:00', '22:00', '02:00', '06:00', '10:00'].map((t) => (
                <span key={t} className="label text-paper/85">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
