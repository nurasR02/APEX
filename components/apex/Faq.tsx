'use client';

import { useId, useState, type CSSProperties } from 'react';

type Item = { q: string; a: string };

/**
 * Questions: one open at a time. The answer opens smoothly (height), the words rise in one after another,
 * a thin line draws under the open question. Static with reduced motion (global rule).
 */
export default function Faq({ items }: { items: readonly Item[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const uid = useId();

  return (
    <div className="border-y border-line">
      {items.map((f, i) => {
        const on = open === i;
        const qid = `${uid}-q${i}`;
        const aid = `${uid}-a${i}`;
        return (
          <div key={f.q} className="border-b border-line last:border-b-0">
            <h3 className="relative">
              <button
                type="button"
                id={qid}
                aria-expanded={on}
                aria-controls={aid}
                onClick={() => setOpen(on ? null : i)}
                className="group flex w-full items-baseline gap-6 py-6 text-left"
              >
                <span className={`label w-8 shrink-0 transition-colors ${on ? 'text-paper' : 'text-paper/85'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="flex-1 text-[19px] font-semibold leading-[26px] text-paper">{f.q}</span>
                <span
                  aria-hidden
                  className={`shrink-0 text-[24px] leading-none transition-transform duration-500 ${
                    on ? 'rotate-[135deg] text-paper' : 'text-paper/85 group-hover:text-paper'
                  }`}
                  style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
                >
                  +
                </span>
              </button>
              {/* a line draws under the open question */}
              <span
                aria-hidden
                className="absolute bottom-0 left-0 h-px w-full origin-left bg-paper/60"
                style={{
                  transform: on ? 'scaleX(1)' : 'scaleX(0)',
                  transition: 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />
            </h3>
            <div
              id={aid}
              role="region"
              aria-labelledby={qid}
              aria-hidden={!on}
              className="grid"
              style={{
                gridTemplateRows: on ? '1fr' : '0fr',
                transition: 'grid-template-rows 550ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <div className="overflow-hidden">
                <p className="max-w-2xl pb-7 pl-14 pt-2 text-[16px] leading-[26px] text-paper/85">
                  {f.a.split(' ').map((w, k) => (
                    <span
                      key={k}
                      className="inline-block"
                      style={
                        {
                          opacity: on ? 1 : 0,
                          transform: on ? 'none' : 'translateY(10px)',
                          transition: `opacity 400ms ease ${120 + k * 18}ms, transform 600ms cubic-bezier(0.16, 1, 0.3, 1) ${120 + k * 18}ms`,
                        } as CSSProperties
                      }
                    >
                      {w}&nbsp;
                    </span>
                  ))}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
