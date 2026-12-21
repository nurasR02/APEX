'use client';

import { useEffect, useState } from 'react';
import { useInView } from './useInView';

const CODE = `def sleep_in(weekday, vacation):
    return not weekday or vacation`;

const TESTS = [
  'sleep_in(False, False) → True',
  'sleep_in(True, False) → False',
  'sleep_in(False, True) → True',
  'sleep_in(True, True) → True',
];

const KEYWORDS = /\b(def|return|not|or)\b/g;

function highlight(src: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of src.matchAll(KEYWORDS)) {
    if (m.index! > last) out.push(src.slice(last, m.index));
    out.push(
      <span key={m.index} className="text-[#E49382]">
        {m[0]}
      </span>,
    );
    last = m.index! + m[0].length;
  }
  out.push(src.slice(last));
  return out;
}

/** The practice editor in miniature: code types itself, then the tests pass one by one. */
export default function TrainerDemo() {
  const { ref, inView, reduced } = useInView<HTMLElement>();
  const [typed, setTyped] = useState(0);
  const [passed, setPassed] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (reduced) {
      setTyped(CODE.length);
      setPassed(TESTS.length);
      return;
    }
    if (!inView) return;
    setTyped(0);
    setPassed(0);
    let i = 0;
    let t = window.setInterval(() => {
      i += 1;
      setTyped(i);
      if (i >= CODE.length) {
        window.clearInterval(t);
        let k = 0;
        t = window.setInterval(() => {
          k += 1;
          setPassed(k);
          if (k >= TESTS.length) window.clearInterval(t);
        }, 380);
      }
    }, 38);
    return () => window.clearInterval(t);
  }, [inView, reduced, run]);

  const done = passed >= TESTS.length;

  return (
    <figure ref={ref} className="border border-line-strong bg-night">
      <figcaption className="sr-only">Пример: код решения задачи Sleep In печатается сам, затем проходят все четыре теста.</figcaption>
      <div aria-hidden>
      <div className="flex items-center gap-4 border-b border-line px-4 py-3">
        <span className="text-[14px] font-semibold">Sleep In</span>
        <span className="chip chip-muted">Лёгкая</span>
        <span className="label ml-auto text-paper/85">Python</span>
      </div>
      <pre className="min-h-[132px] overflow-hidden px-4 py-5 font-mono text-[14px] leading-[24px] text-paper md:text-[15px]">
        {highlight(CODE.slice(0, typed))}
        {!done && <span className="cursor-blink ml-[1px] inline-block h-[2px] w-[0.6em] bg-signal align-baseline" />}
      </pre>
      <div className="border-t border-line bg-night-0 px-4 py-4 font-mono text-[13px] leading-[22px]">
        <p className="label mb-2 text-paper/85">Вывод</p>
        {TESTS.map((t, i) => (
          <p
            key={t}
            className={`transition-all duration-500 ${i < passed ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'}`}
          >
            <span className="text-paper">✓ Тест {i + 1}</span> <span className="text-paper/85">{t}</span>
          </p>
        ))}
        <p className={`mt-2 transition-opacity duration-500 ${done ? 'opacity-100' : 'opacity-0'}`}>
          <span className="font-semibold text-paper">Все тесты пройдены.</span> <span className="text-paper/85">0,02 с</span>
        </p>
      </div>
      </div>
      <div className="flex justify-end border-t border-line px-4 py-2">
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="label text-paper/85 transition-colors hover:text-paper"
          aria-label="Показать решение ещё раз"
        >
          Ещё раз ↻
        </button>
      </div>
    </figure>
  );
}
