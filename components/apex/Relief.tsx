'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { SUNSET, steps } from './ramp';

const F = 200; // design font size inside the SVG coordinate system
const CAP = 0.727 * F; // Inter cap height
const BASE = F; // baseline y
const TOP = BASE - CAP;
const PAD = 4;

type Props = {
  text: string;
  className?: string;
  /** Peak position as a fraction of the first glyph (x) — defaults to its centre. */
  peakGlyph?: number;
  /** number of sunset steps inside the letters */
  bands?: number;
  animate?: boolean;
  /** wait for the landing intro (if it plays) before drawing the isolines */
  afterIntro?: boolean;
  title?: string;
};

/**
 * Relief letters: the brand's main device. The text is a window into one mountain;
 * inside, the tone changes in steps by height — dark red at the peak, blush at the foot.
 * Thin isolines on top, one dark line near the peak, paper outline.
 */
export default function Relief({ text, className, peakGlyph = 0, bands = 22, animate = true, afterIntro = false, title }: Props) {
  const rawId = useId();
  const id = 'r' + rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const measureRef = useRef<SVGTextElement>(null);
  const revealRef = useRef<SVGCircleElement>(null);
  // Initial estimate for SSR; refined after fonts load.
  const [box, setBox] = useState(() => {
    const w = text.length * 0.68 * F;
    const g = 0.72 * F;
    return { w, peakX: g / 2 + peakGlyph * g };
  });

  useEffect(() => {
    let cancelled = false;
    const measure = () => {
      const el = measureRef.current;
      if (!el || cancelled) return;
      try {
        const w = el.getComputedTextLength();
        const startIdx = Math.min(peakGlyph, text.length - 1);
        let x0 = 0;
        for (let i = 0; i < startIdx; i++) x0 += el.getSubStringLength(i, 1);
        const gw = el.getSubStringLength(startIdx, 1);
        if (w > 0) setBox({ w, peakX: x0 + gw / 2 });
      } catch {
        /* keep estimate */
      }
    };
    measure();
    if (typeof document !== 'undefined' && document.fonts) document.fonts.ready.then(measure);
    return () => {
      cancelled = true;
    };
  }, [text, peakGlyph]);

  const W = box.w + PAD * 2;
  const cx = box.peakX + PAD;
  const cy = TOP + 6;
  const maxR = Math.hypot(Math.max(cx, W - cx), BASE + PAD - cy) * 1.02;
  // peak (deep red) → foot (salmon); brandbook p.03: A deep, P scarlet, E ember, X salmon
  const fills = steps([...SUNSET].reverse().slice(0, 6), bands);
  const radii = Array.from({ length: bands }, (_, i) => ((i + 1) / bands) * maxR);

  // 800ms ease-out reveal; static with prefers-reduced-motion
  useEffect(() => {
    const el = revealRef.current;
    if (!el) return;
    const full = maxR * 1.1;
    if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.setAttribute('r', String(full));
      return;
    }
    let raf = 0;
    const wait = afterIntro && document.documentElement.dataset.intro === 'on' ? 1100 : 0;
    const t0 = performance.now() + wait;
    const tick = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - t0) / 800));
      el.setAttribute('r', String(full * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate, afterIntro, maxR]);

  const textProps = {
    x: PAD,
    y: BASE,
    fontSize: F,
    fontWeight: 900,
    letterSpacing: '-0.035em',
    style: { fontFamily: 'var(--font-inter), system-ui, sans-serif', fontVariationSettings: '"opsz" 32' },
  } as const;

  return (
    <svg
      viewBox={`0 ${TOP - PAD} ${W} ${CAP + PAD * 2}`}
      className={className}
      role="img"
      aria-label={title ?? text}
      overflow="visible"
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <text {...textProps}>{text}</text>
        </clipPath>
        {/* reveal mask: isolines draw from the peak downward */}
        <mask id={`${id}-reveal`} maskUnits="userSpaceOnUse" x={-W} y={-W} width={W * 3} height={W * 3}>
          <circle ref={revealRef} cx={cx} cy={cy} r={animate ? 0 : maxR * 1.1} fill="#fff" />
        </mask>
      </defs>

      {/* invisible copy used for measurement */}
      <text ref={measureRef} {...textProps} fill="none" aria-hidden>
        {text}
      </text>

      {/* outline: stroked underneath so only the outer half shows (hides variable-font overlaps) */}
      <text
        {...textProps}
        fill="none"
        stroke="#F2EFEA"
        strokeWidth={3}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="miter"
        aria-hidden
      >
        {text}
      </text>

      <g clipPath={`url(#${id}-clip)`}>
        {/* steps, outermost (foot, blush) first */}
        {radii
          .map((r, i) => ({ r, fill: fills[i] }))
          .reverse()
          .map(({ r, fill }) => (
            <circle key={r} cx={cx} cy={cy} r={r} fill={fill} />
          ))}
        {/* isolines — draw from the peak down */}
        <g mask={`url(#${id}-reveal)`}>
        {radii.map((r) => (
          <circle
            key={`l${r}`}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="#F2EFEA"
            strokeOpacity={0.6}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        </g>
        {/* one dark line near the peak */}
        <circle
          cx={cx}
          cy={cy}
          r={radii[Math.min(2, radii.length - 1)] * 0.98}
          fill="none"
          stroke="#0A0A0A"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </g>

    </svg>
  );
}
