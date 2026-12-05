'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/**
 * Text entrances for scrolling, built from the brand's devices
 * (cursor, steps, the peak, code, the sunset ramp, isolines).
 * They start when the text enters the screen; with prefers-reduced-motion
 * the final text is shown at once. Effects keep the final layout from the
 * first frame, so nothing below jumps.
 */

export type TextFxVariant =
  | 'mask'
  | 'cascade'
  | 'type'
  | 'scramble'
  | 'steps'
  | 'peak'
  | 'scrub'
  | 'slot'
  // special effects
  | 'blueprint'
  | 'glitch'
  | 'assemble'
  | 'scan'
  | 'sunset'
  | 'shockwave'
  | 'odometer'
  | 'magnet';

function useEnter<T extends HTMLElement>(replay: boolean, delay: number, afterIntro: boolean) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const r = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduced(r);
    if (r) {
      setOn(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const wait = delay + (afterIntro && document.documentElement.dataset.intro === 'on' ? 1150 : 0);
    let t = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          t = window.setTimeout(() => setOn(true), wait);
          if (!replay) io.disconnect();
        } else if (replay && e.boundingClientRect.top > 0) {
          window.clearTimeout(t);
          setOn(false); // scrolled back above it: play again next time
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, [replay, delay, afterIntro]);
  return { ref, on, reduced };
}

const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';
const SUNSET = ['#7A0A06', '#CC160E', '#D6372A', '#DD5947', '#E17864', '#E49382', '#E9C9BE', '#F2EFEA'];

/** deterministic "random" in [-1, 1] so server and client render the same */
const rnd = (i: number, salt = 1) => Math.sin(i * 12.9898 * salt + 78.233) * 0.5 + Math.cos(i * 4.1414 + salt) * 0.5;

/** Final text in the flow (sizes the box) + an animated layer on top. */
function Layered({ text, children }: { text: ReactNode; children: ReactNode }) {
  return (
    <span className="relative inline-block">
      <span className="invisible">{text}</span>
      <span aria-hidden className="absolute inset-0">
        {children}
      </span>
    </span>
  );
}

/** 1 · Lines slide up from behind an invisible edge, one after another. */
function Mask({ lines, on }: { lines: ReactNode[]; on: boolean }) {
  return (
    <>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <span
            className="block"
            style={{ transform: on ? 'none' : 'translateY(110%)', transition: `transform 1000ms ${ease} ${i * 110}ms` }}
          >
            {l}
          </span>
        </span>
      ))}
    </>
  );
}

/** Per-letter spans, words kept together so lines wrap like normal text. */
function Letters({ text, render }: { text: string; render: (ch: string, i: number) => ReactNode }) {
  let k = 0;
  return (
    <span aria-label={text}>
      {text.split(' ').map((w, wi, all) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden>
          {w.split('').map((ch) => render(ch, k++))}
          {wi < all.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}

/** 2 · Letters climb in one by one with a small tilt — a ridge rising. */
function Cascade({ text, on }: { text: string; on: boolean }) {
  return (
    <Letters
      text={text}
      render={(ch, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom">
          <span
            className="inline-block"
            style={{
              transform: on ? 'none' : 'translateY(105%) rotate(10deg)',
              opacity: on ? 1 : 0,
              transition: `transform 900ms ${ease} ${i * 22}ms, opacity 400ms ease ${i * 22}ms`,
            }}
          >
            {ch}
          </span>
        </span>
      )}
    />
  );
}

/** 3 · The line types itself; the red cursor runs ahead and stays blinking. */
function Type({ text, on, reduced, speed = 34 }: { text: string; on: boolean; reduced: boolean; speed?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduced) return setN(text.length);
    if (!on) return setN(0);
    let i = 0;
    const t = window.setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) window.clearInterval(t);
    }, speed);
    return () => window.clearInterval(t);
  }, [on, reduced, text, speed]);
  const cursor = (
    // zero-width anchor, so the moving cursor never re-wraps the text
    <span key="cursor" className="relative inline-block w-0">
      <span
        className={`absolute bottom-[0.12em] left-[0.05em] inline-block bg-signal ${n >= text.length ? 'cursor-blink' : ''}`}
        style={{ width: '0.5em', height: '0.09em' }}
      />
    </span>
  );
  return (
    <span aria-label={text}>
      {n === 0 && cursor}
      <Letters
        text={text}
        render={(ch, i) => (
          <span key={i}>
            <span style={{ visibility: i < n ? 'visible' : 'hidden' }}>{ch}</span>
            {i === n - 1 && cursor}
          </span>
        )}
      />
    </span>
  );
}

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVXYZ0123456789#%&/<>{}=+';

/** 4 · Code decodes into words: random glyphs settle left to right. */
function Scramble({ text, on, reduced }: { text: string; on: boolean; reduced: boolean }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (reduced) return setOut(text);
    if (!on) return setOut(text.replace(/\S/g, ' '));
    let raf = 0;
    const t0 = performance.now();
    const dur = 1100;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const settled = Math.floor(k * text.length);
      setOut(
        text
          .split('')
          .map((ch, i) => (ch === ' ' || i < settled ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(''),
      );
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, reduced, text]);
  return (
    <span aria-label={text}>
      <Layered text={text}>{out}</Layered>
    </span>
  );
}

/** 5 · Revealed in night steps: the text appears band by band, bottom up — no smooth wipe. */
function Steps({ children, on }: { children: ReactNode; on: boolean }) {
  return (
    <span
      className="inline-block"
      style={{ clipPath: on ? 'inset(0 0 0 0)' : 'inset(100% 0 0 0)', transition: 'clip-path 900ms steps(6, end)' }}
    >
      {children}
    </span>
  );
}

/** 6 · From the peak: the text opens in a circle that grows out of one point, like isolines. */
function Peak({ children, on }: { children: ReactNode; on: boolean }) {
  return (
    <span
      className="inline-block"
      style={{
        clipPath: on ? 'circle(150% at 6% 10%)' : 'circle(0% at 6% 10%)',
        transition: `clip-path 1400ms ${ease}`,
      }}
    >
      {children}
    </span>
  );
}

/** 7 · Read as you scroll: words light up one by one, tied to the scroll position. */
function Scrub({ text, reduced }: { text: string; reduced: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [p, setP] = useState(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) return setP(1);
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        setP(Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (vh * 0.5))));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);
  const words = text.split(' ');
  return (
    <span ref={ref} aria-label={text}>
      {words.map((w, i) => (
        <span
          key={i}
          aria-hidden
          className="transition-colors duration-300"
          style={{ color: p * words.length > i + 0.5 ? 'var(--paper)' : 'rgb(242 239 234 / 0.18)' }}
        >
          {w}{' '}
        </span>
      ))}
    </span>
  );
}

/** 8 · The accent word rolls like a counter through the night, pausing on each word, and stops on the right one. */
function Slot({ words, on, reduced }: { words: string[]; on: boolean; reduced: boolean }) {
  const last = words.length - 1;
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (reduced) return setIdx(last);
    if (!on) return setIdx(0);
    let i = 0;
    const t = window.setInterval(() => {
      i += 1;
      setIdx(i);
      if (i >= last) window.clearInterval(t);
    }, 430);
    return () => window.clearInterval(t);
  }, [on, reduced, last]);
  return (
    <span className="relative inline-block h-[1.15em] overflow-hidden align-bottom" aria-label={words[last]}>
      <span
        aria-hidden
        className="flex flex-col"
        style={{ transform: `translateY(-${idx * 1.15}em)`, transition: `transform 380ms ${ease}` }}
      >
        {words.map((w, i) => (
          <span
            key={i}
            className="block h-[1.15em] whitespace-nowrap leading-[1.15em]"
            style={{ opacity: i === idx ? 1 : 0.35, transition: 'opacity 300ms ease' }}
          >
            {w}
          </span>
        ))}
      </span>
    </span>
  );
}

/* ------------------------------ special effects ----------------------------- */

/** 9 · Blueprint: the outline appears first, then the fill rises in night steps. */
function Blueprint({ text, on }: { text: string; on: boolean }) {
  return (
    <span aria-label={text}>
      <Layered text={text}>
        <span
          className="absolute inset-0"
          style={{
            color: 'transparent',
            WebkitTextStroke: '1.5px currentColor',
            opacity: on ? 1 : 0,
            transition: 'opacity 300ms ease',
          }}
        >
          {text}
        </span>
        <span
          className="absolute inset-0"
          style={{
            clipPath: on ? 'inset(0 0 0 0)' : 'inset(100% 0 0 0)',
            transition: 'clip-path 1000ms steps(7, end) 450ms',
          }}
        >
          {text}
        </span>
      </Layered>
    </span>
  );
}

/** 10 · Glitch: the line arrives in four shifted slices, one of them red, and snaps together. */
function Glitch({ text, on }: { text: string; on: boolean }) {
  const slices = [
    { top: 0, bottom: 72, x: -0.6, red: false },
    { top: 28, bottom: 48, x: 0.9, red: true },
    { top: 52, bottom: 24, x: -0.35, red: false },
    { top: 76, bottom: 0, x: 0.5, red: false },
  ];
  return (
    <span aria-label={text}>
      <Layered text={text}>
        {slices.map((s, i) => (
          <span
            key={i}
            className="absolute inset-0"
            style={{
              clipPath: `inset(${s.top}% 0 ${s.bottom}% 0)`,
              color: s.red && !on ? 'var(--signal)' : undefined,
              transform: on ? 'none' : `translateX(${s.x}em)`,
              opacity: on ? 1 : 0.0,
              transition: `transform 520ms steps(4, end) ${i * 60}ms, opacity 120ms linear ${i * 60}ms, color 0ms linear 600ms`,
            }}
          >
            {text}
          </span>
        ))}
      </Layered>
    </span>
  );
}

/** 11 · Assembly: letters fly in from one point — the peak — and land in place. */
function Assemble({ text, on }: { text: string; on: boolean }) {
  return (
    <Letters
      text={text}
      render={(ch, i) => (
        <span
          key={i}
          className="inline-block"
          style={{
            transform: on
              ? 'none'
              : `translate(${-i * 0.42 + rnd(i) * 0.3}em, ${-1.4 - Math.abs(rnd(i, 3)) * 0.8}em) rotate(${rnd(i, 7) * 40}deg) scale(0.6)`,
            opacity: on ? 1 : 0,
            transition: `transform 1100ms ${ease} ${i * 28}ms, opacity 500ms ease ${i * 28}ms`,
          }}
        >
          {ch}
        </span>
      )}
    />
  );
}

/** 12 · Scanner: the red cursor runs along the baseline and leaves the text behind it. */
function Scan({ text, on }: { text: string; on: boolean }) {
  const dur = 900 + text.length * 18;
  return (
    <span aria-label={text}>
      <Layered text={text}>
        <span
          className="absolute inset-0"
          style={{ clipPath: on ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)', transition: `clip-path ${dur}ms linear` }}
        >
          {text}
        </span>
        <span
          className="absolute bottom-[0.12em] h-[0.09em] w-[0.5em] bg-signal"
          style={{
            left: on ? '100%' : '0%',
            opacity: on ? 0 : 1,
            transition: `left ${dur}ms linear, opacity 200ms ease ${dur}ms`,
          }}
        />
      </Layered>
    </span>
  );
}

/** 13 · Sunset wave: each letter runs through the sunset steps — deep red to paper — in a wave. */
function Sunset({ text, on }: { text: string; on: boolean }) {
  return (
    <Letters
      text={text}
      render={(ch, i) => (
        <span
          key={`${i}-${on}`}
          className="inline-block"
          style={
            on
              ? {
                  animation: `apex-sunset 900ms steps(1, end) both, apex-rise 700ms ${ease} both`,
                  animationDelay: `${i * 40}ms, ${i * 40}ms`,
                }
              : { opacity: 0 }
          }
        >
          {ch}
        </span>
      )}
    />
  );
}

/** 14 · Shockwave: isolines ripple out of the word as it lands. */
function Shockwave({ children, on }: { children: ReactNode; on: boolean }) {
  return (
    <span className="relative inline-block">
      <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-0 w-0">
        {[0, 1, 2, 3].map((k) => (
          <span
            key={`${k}-${on}`}
            className="absolute rounded-full border border-paper"
            style={{
              width: '6em',
              height: '3.2em',
              left: '-3em',
              top: '-1.6em',
              opacity: 0,
              animation: on ? `apex-shock 1600ms ${ease} ${k * 160}ms both` : 'none',
            }}
          />
        ))}
      </span>
      <span
        className="relative inline-block"
        style={{
          transform: on ? 'none' : 'scale(0.92)',
          opacity: on ? 1 : 0,
          transition: `transform 900ms ${ease}, opacity 500ms ease`,
        }}
      >
        {children}
      </span>
    </span>
  );
}

/** 15 · Altimeter: every digit rolls on its own drum and stops on the value. */
function Odometer({ text, on }: { text: string; on: boolean }) {
  let d = 0;
  return (
    <span aria-label={text}>
      {text.split(/(\s+)/).map((word, wi) => (
        <span key={wi} aria-hidden className={/\s/.test(word) ? '' : 'inline-block whitespace-nowrap'}>
          {word.split('').map((ch, ci) => {
            const i = wi * 100 + ci;
            if (!/\d/.test(ch)) return <span key={i}>{ch}</span>;
            const k = d++;
            const target = Number(ch) + 10; // one full turn before stopping
            return (
              <span
                key={i}
                className="relative inline-block h-[1em] overflow-hidden leading-none"
                style={{ verticalAlign: '-0.2em' }}
              >
                <span className="invisible">{ch}</span>
                <span
                  className="absolute left-0 top-0 flex flex-col"
                  style={{
                    transform: on ? `translateY(-${target}em)` : 'none',
                    transition: `transform ${1300 + k * 220}ms ${ease} ${k * 80}ms`,
                  }}
                >
                  {Array.from({ length: 20 }, (_, n) => (
                    <span key={n} className="block h-[1em] leading-none">
                      {n % 10}
                    </span>
                  ))}
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

/** 16 · Magnet: letters arrive, then shy away from the pointer and spring back. */
function Magnet({ text, on, reduced }: { text: string; on: boolean; reduced: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (reduced) return;
    const el = box.current;
    if (!el) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>('[data-ch]'));
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        for (const l of letters) {
          const r = l.getBoundingClientRect();
          const dx = r.left + r.width / 2 - e.clientX;
          const dy = r.top + r.height / 2 - e.clientY;
          const dist = Math.hypot(dx, dy);
          const f = Math.max(0, 1 - dist / 140);
          l.style.transform = f ? `translate(${(dx / (dist || 1)) * f * 14}px, ${(dy / (dist || 1)) * f * 14}px)` : '';
        }
      });
    };
    const leave = () => letters.forEach((l) => (l.style.transform = ''));
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);
  return (
    <span ref={box}>
      <Letters
        text={text}
        render={(ch, i) => (
          <span
            key={i}
            className="inline-block"
            style={{
              opacity: on ? 1 : 0,
              transform: on ? undefined : 'translateY(0.4em)',
              transition: `opacity 500ms ease ${i * 18}ms, transform 500ms ${ease} ${i * 18}ms`,
            }}
          >
            <span data-ch className="inline-block transition-transform duration-300 ease-out">
              {ch}
            </span>
          </span>
        )}
      />
    </span>
  );
}

export default function TextFx({
  variant,
  text = '',
  lines,
  words,
  children,
  replay = false,
  delay = 0,
  afterIntro = false,
  className = '',
  style,
}: {
  variant: TextFxVariant;
  text?: string;
  lines?: ReactNode[];
  words?: string[];
  children?: ReactNode;
  replay?: boolean;
  /** extra wait after the text enters the screen, ms */
  delay?: number;
  /** on the landing page: wait for the intro if it is playing */
  afterIntro?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const { ref, on, reduced } = useEnter<HTMLSpanElement>(replay, delay, afterIntro);
  let body: ReactNode = null;
  switch (variant) {
    case 'mask':
      body = <Mask lines={lines ?? [text]} on={on} />;
      break;
    case 'cascade':
      body = <Cascade text={text} on={on} />;
      break;
    case 'type':
      body = <Type text={text} on={on} reduced={reduced} />;
      break;
    case 'scramble':
      body = <Scramble text={text} on={on} reduced={reduced} />;
      break;
    case 'steps':
      body = <Steps on={on}>{children ?? text}</Steps>;
      break;
    case 'peak':
      body = <Peak on={on}>{children ?? text}</Peak>;
      break;
    case 'scrub':
      body = <Scrub text={text} reduced={reduced} />;
      break;
    case 'slot':
      body = <Slot words={words ?? [text]} on={on} reduced={reduced} />;
      break;
    case 'blueprint':
      body = <Blueprint text={text} on={on} />;
      break;
    case 'glitch':
      body = <Glitch text={text} on={on} />;
      break;
    case 'assemble':
      body = <Assemble text={text} on={on} />;
      break;
    case 'scan':
      body = <Scan text={text} on={on} />;
      break;
    case 'sunset':
      body = <Sunset text={text} on={on} />;
      break;
    case 'shockwave':
      body = <Shockwave on={on}>{children ?? text}</Shockwave>;
      break;
    case 'odometer':
      body = <Odometer text={text} on={on} />;
      break;
    case 'magnet':
      body = <Magnet text={text} on={on} reduced={reduced} />;
      break;
  }
  return (
    <span ref={ref} className={`relative ${variant === 'mask' ? 'block' : 'inline'} ${className}`} style={style}>
      {body}
    </span>
  );
}

export { SUNSET as SUNSET_STEPS };
