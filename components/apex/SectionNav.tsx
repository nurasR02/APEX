'use client';

import { useEffect, useRef, useState } from 'react';

export type NavSection = { id: string; label: string; hint?: string };

/**
 * Section navigator, top centre: shows where you are on the long page and how far down,
 * opens into the list of sections ("rollout"). Scroll-spy + smooth scroll, Esc / outside click closes.
 */
export default function SectionNav({ sections }: { sections: NavSection[] }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  // the pill sits under the header and would cover headings: hide it while scrolling down, show it on the way up
  const [tucked, setTucked] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // scroll-spy: the section that crosses the upper third of the screen is current
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const i = sections.findIndex((s) => s.id === e.target.id);
            if (i >= 0) setActive(i);
          }
        }
      },
      { rootMargin: '-30% 0px -65% 0px' },
    );
    els.forEach((el) => io.observe(el));
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
      if (y < 240) setTucked(false);
      else if (y > lastY + 4) setTucked(true);
      else if (y < lastY - 4) setTucked(false);
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [sections]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  const current = sections[active];

  return (
    <div
      ref={root}
      className="section-nav rise pointer-events-none fixed inset-x-0 z-[55] flex justify-center px-4"
      style={{ ['--d' as string]: '900ms' }}
    >
      <nav
        aria-label="Разделы страницы"
        className="section-nav-box pointer-events-auto relative w-full transition-[transform,opacity] duration-300"
        style={tucked && !open ? { transform: 'translateY(-160%)', opacity: 0, pointerEvents: 'none' } : undefined}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls="section-list"
          onClick={() => setOpen((v) => !v)}
          className="relative flex h-11 w-full items-center gap-3 overflow-hidden border border-paper/45 bg-night px-4 text-left transition-colors hover:border-paper"
        >
          <span className="label text-paper/85">{String(active + 1).padStart(2, '0')}</span>
          <span key={current?.id} className="rise flex-1 truncate text-[15px] font-semibold text-paper" style={{ ['--intro' as string]: '0ms' }}>
            {current?.label}
          </span>
          <span aria-hidden className={`label text-paper transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>
            ▾
          </span>
          {/* how far down the page */}
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-line">
            <span className="block h-full origin-left bg-paper" style={{ transform: `scaleX(${progress})` }} />
          </span>
        </button>

        <ol
          id="section-list"
          hidden={!open}
          className="absolute left-1/2 top-[calc(100%+8px)] w-[min(340px,calc(100vw-32px))] -translate-x-1/2 border border-paper/45 bg-night py-2"
        >
          {sections.map((s, i) => (
            <li key={s.id} className="rise" style={{ ['--intro' as string]: '0ms', ['--d' as string]: `${i * 35}ms` }}>
              <a
                href={`#${s.id}`}
                onClick={() => setOpen(false)}
                aria-current={i === active ? 'location' : undefined}
                className={`group flex items-baseline gap-3 px-4 py-2.5 transition-colors hover:bg-plum ${
                  i === active ? 'text-paper' : 'text-paper/85'
                }`}
              >
                <span className="label w-6 shrink-0 text-paper/85">{String(i + 1).padStart(2, '0')}</span>
                <span className="flex-1">
                  <span className="block text-[15px] font-semibold">{s.label}</span>
                  {s.hint && <span className="mt-0.5 block text-[14px] text-paper/85">{s.hint}</span>}
                </span>
                {i === active && (
                  <span aria-hidden className="text-[9px] text-paper">
                    ▲
                  </span>
                )}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
