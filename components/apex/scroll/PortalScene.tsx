'use client';

import type { ReactNode } from 'react';
import Relief from '../Relief';
import NightSteps from '../NightSteps';
import { easeInOut, easeOut, seg, useScrollProgress } from './useScrollProgress';

/**
 * Scene B — fly into the letter A.
 * The relief A stands alone; the scroll flies the camera into the triangle window of the A
 * (the counter is see-through night), the screen turns to night, and the next part
 * of the page opens on the other side.
 */
export default function PortalScene({ caption, children }: { caption: ReactNode; children: ReactNode }) {
  const { ref, p: raw, reduced } = useScrollProgress<HTMLElement>();
  const p = reduced ? 1 : raw;

  const intro = 1 - seg(p, 0.04, 0.16); // caption fades away
  const zoomK = easeInOut(seg(p, 0.12, 0.62)); // the flight
  // exponential feels like constant speed; capped at 28× — larger scales make the browser
  // rasterise a huge layer and leave stale tiles behind when you scroll back
  const scale = Math.pow(28, zoomK);
  const frontOpacity = 1 - seg(p, 0.44, 0.54); // the letter dissolves into night as we pass through
  const backK = easeOut(seg(p, 0.54, 0.76)); // the other side opens

  return (
    <section ref={ref} className="relative h-[210vh]" aria-label="Влёт в букву A">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-night">
        {/* the other side */}
        <div
          className="absolute inset-0 flex items-center"
          style={{ opacity: backK, transform: `scale(${0.94 + 0.06 * backK})` }}
        >
          <NightSteps cx={70} cy={30} count={20} />
          <div className="container-apex relative">{children}</div>
        </div>

        {/* the front: one mountain, the letter A */}
        <div
          aria-hidden={frontOpacity === 0}
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{
            opacity: frontOpacity,
            pointerEvents: frontOpacity ? 'auto' : 'none',
            visibility: frontOpacity === 0 ? 'hidden' : 'visible',
          }}
        >
          <div style={{ transform: zoomK ? `scale(${scale})` : 'none', transformOrigin: '50% 55%' }}>
            <Relief text="A" className="h-[46svh] w-auto" title="Символ Apex" />
          </div>
          <div
            className="container-apex mt-10 text-center"
            style={{ opacity: intro, transform: `translateY(${(1 - intro) * -20}px)` }}
          >
            <p className="h-display text-[36px] md:text-[56px]">{caption}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
