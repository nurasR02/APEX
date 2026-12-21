import type { CSSProperties } from 'react';
import { ASCENT_MARKERS } from '@/lib/apex/content';

/**
 * "24 часа — один подъём": the hackathon format drawn as an ascent profile.
 * Hour on x, height on y. One peak, one red dot.
 */
const W = 1200;
const H = 360;
const PAD_X = 16;
const PAD_TOP = 48;
const PAD_BOTTOM = 48;

// a hand-shaped climb: small dips (night) but always up overall
const HEIGHTS = [0, 0.04, 0.08, 0.13, 0.15, 0.2, 0.26, 0.3, 0.33, 0.36, 0.42, 0.47, 0.52, 0.55, 0.53, 0.56, 0.6, 0.63, 0.68, 0.74, 0.79, 0.84, 0.88, 0.94, 1];

const x = (h: number) => PAD_X + (h / 24) * (W - PAD_X * 2);
const y = (v: number) => H - PAD_BOTTOM - v * (H - PAD_TOP - PAD_BOTTOM);

export default function AscentProfile() {
  const pts = HEIGHTS.map((v, h) => [x(h), y(v)] as const);
  const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');
  const area = `${line} L${x(24)} ${H - PAD_BOTTOM} L${x(0)} ${H - PAD_BOTTOM} Z`;
  const ticks = [0, 3, 6, 9, 12, 15, 18, 21, 24];

  return (
    <figure className="w-full" data-draw>
      <div tabIndex={0} role="region" aria-label="Профиль хакатона, прокручивается вбок" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:overflow-visible md:px-0">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[640px]" role="img" aria-labelledby="ascent-title">
          <title id="ascent-title">Профиль хакатона: старт, идея, команда в потоке, MVP, ночь, feature freeze, демо</title>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={PAD_TOP - 16} y2={H - PAD_BOTTOM} stroke="#F2EFEA" strokeOpacity={0.07} />
              <text
                x={x(t)}
                y={H - 16}
                textAnchor={t === 0 ? 'start' : t === 24 ? 'end' : 'middle'}
                fill="#8E8296"
                fontSize={13}
                style={{ fontFamily: 'var(--font-anonymous)', letterSpacing: '0.1em' }}
              >
                {String(t).padStart(2, '0')}:00
              </text>
            </g>
          ))}
          <path d={area} fill="#1C0C1A" className="grow" />
          <path d={line} pathLength={1} className="draw" fill="none" stroke="#F2EFEA" strokeWidth={2} strokeLinejoin="round" />
          {ASCENT_MARKERS.map((m) => {
            const px = x(m.h);
            const py = y(HEIGHTS[m.h]);
            const peak = 'peak' in m && m.peak;
            return (
              <g key={m.label} className="pop" style={{ '--d': `${200 + (m.h / 24) * 1400}ms` } as CSSProperties}>
                {peak ? (
                  <circle cx={px} cy={py} r={7} fill="#E3120B" />
                ) : (
                  <path d={`M${px} ${py - 7} L${px + 6} ${py + 4} L${px - 6} ${py + 4} Z`} fill="#F2EFEA" />
                )}
                <text
                  x={px}
                  y={py - 18}
                  textAnchor={m.h === 0 ? 'start' : peak ? 'end' : 'middle'}
                  fill={peak ? '#F2EFEA' : '#8E8296'}
                  fontSize={13}
                  style={{ fontFamily: 'var(--font-anonymous)', letterSpacing: '0.14em', textTransform: 'uppercase' }}
                >
                  {m.label.toUpperCase()}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </figure>
  );
}
