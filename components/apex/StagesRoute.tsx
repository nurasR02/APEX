import type { CSSProperties } from 'react';

export type Stage = { n: string; title: string; when: string; text: string };

// three plateaus that step up — the brand's steps, not a smooth slope
const PATH = 'M8 150 H300 V112 H316 V96 H620 V58 H636 V30 H930';
const MARKS = [
  { x: 150, y: 150 },
  { x: 470, y: 96 },
];
const PEAK = { x: 930, y: 30 };

/** Registration → online stage → offline final, drawn as a stepped climb that draws itself on scroll. */
export default function StagesRoute({ stages }: { stages: Stage[] }) {
  return (
    <div data-draw>
      <svg viewBox="0 0 940 170" className="hidden h-auto w-full md:block" aria-hidden overflow="visible">
        <path d={PATH} pathLength={1} className="draw" fill="none" stroke="#F2EFEA" strokeWidth={2} />
        {MARKS.map((m, i) => (
          <path
            key={i}
            d={`M${m.x} ${m.y - 10} L${m.x + 8} ${m.y + 4} L${m.x - 8} ${m.y + 4} Z`}
            fill="#F2EFEA"
            className="pop"
            style={{ '--d': `${400 + i * 500}ms` } as CSSProperties}
          />
        ))}
        <circle
          cx={PEAK.x}
          cy={PEAK.y}
          r={9}
          fill="#E3120B"
          className="pop"
          style={{ '--d': '1500ms' } as CSSProperties}
        />
      </svg>
      <ol className="grid gap-0 md:mt-8 md:grid-cols-3">
        {stages.map((s, i) => (
          <li
            key={s.n}
            data-reveal
            style={{ '--d': `${200 + i * 160}ms` } as CSSProperties}
            className="border-t border-line py-6 md:border-l md:border-t-0 md:px-6 md:py-2 md:first:border-l-0 md:first:pl-0"
          >
            <span className="label flex items-center gap-2 text-paper/85">
              <span
                aria-hidden
                className={i === stages.length - 1 ? 'h-2 w-2 rounded-full bg-signal' : 'text-[9px] text-paper'}
              >
                {i === stages.length - 1 ? '' : '▲'}
              </span>
              {s.n} · {s.when}
            </span>
            <p className="h-section mt-3 text-[26px] md:text-[30px]">{s.title}</p>
            <p className="mt-3 max-w-sm text-[16px] leading-[24px] text-paper/80">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
