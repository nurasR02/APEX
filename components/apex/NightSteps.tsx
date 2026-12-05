'use client';

import { useEffect, useRef } from 'react';
import { NIGHT, steps } from './ramp';

type Props = {
  /** peak position in % of the box */
  cx?: number;
  cy?: number;
  /** number of night steps (brandbook: 18–26 per canvas) */
  count?: number;
  /** subtle parallax behind the cursor, 2–4 px */
  parallax?: boolean;
  /** isolines slowly ripple out of the peak */
  ripple?: boolean;
  className?: string;
};

/**
 * Night background: discrete steps by height (not a gradient) plus thin isolines.
 */
export default function NightSteps({ cx = 30, cy = 40, count = 22, parallax = false, ripple = false, className = '' }: Props) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!parallax) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const dx = (e.clientX / window.innerWidth - 0.5) * 6; // ±3px
        const dy = (e.clientY / window.innerHeight - 0.5) * 6;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [parallax]);

  const W = 1600;
  const H = 1000;
  const x = (cx / 100) * W;
  const y = (cy / 100) * H;
  const maxR = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
  const fills = steps(NIGHT, count); // outer (night) → inner (wine)
  // inner steps are tighter, like contour lines bunching near a summit
  const radii = Array.from({ length: count }, (_, i) => maxR * Math.pow((count - i) / count, 1.35));
  const lines = Array.from({ length: 34 }, (_, i) => maxR * 1.25 * Math.pow((i + 1) / 34, 1.2));

  return (
    <div className={`pointer-events-none absolute inset-[-6px] overflow-hidden ${className}`} aria-hidden>
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full transition-transform duration-700 ease-out"
      >
        <rect width={W} height={H} fill={fills[0]} />
        {radii.map((r, i) => (
          <ellipse key={i} cx={x} cy={y} rx={r * 1.08} ry={r} fill={fills[i]} />
        ))}
        {lines.map((r, i) => (
          <ellipse
            key={`l${i}`}
            cx={x + r * 0.12}
            cy={y}
            rx={r * 1.15}
            ry={r}
            fill="none"
            stroke="#F2EFEA"
            strokeOpacity={0.045}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {ripple &&
          [0, 2500, 5000].map((d) => (
            <ellipse
              key={d}
              className="ripple"
              cx={x}
              cy={y}
              rx={maxR * 0.55}
              ry={maxR * 0.5}
              fill="none"
              stroke="#F2EFEA"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              style={{ transformOrigin: `${x}px ${y}px`, ['--d' as string]: `${d}ms` }}
            />
          ))}
      </svg>
    </div>
  );
}
