import { steps } from '../ramp';
import { NIGHT } from '../ramp';
import IntroCurtainDone from './IntroCurtainDone';

// Runs while the HTML is parsed, before the curtain paints: skip the intro on repeat visits.
const SKIP = `try{var h=document.documentElement;h.dataset.intro=(sessionStorage.getItem('apex-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)?'off':'on'}catch(e){document.documentElement.dataset.intro='on'}`;

/**
 * Intro, ~1.4 s, once per visit: "APEX HQ_" rises letter by letter, then the night
 * steps fold away from the bottom up and uncover the mountain. Pure CSS, so it also
 * finishes without JS; hidden with prefers-reduced-motion.
 */
export default function IntroCurtain() {
  const bands = steps([...NIGHT].reverse().slice(0, 6).reverse(), 9);
  const word = 'APEX';
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SKIP }} />
      <div className="intro-curtain" aria-hidden>
        {bands.map((c, i) => (
          <div key={i} className="band" style={{ background: c, ['--i' as string]: bands.length - 1 - i }} />
        ))}
        <div className="intro-logo">
          <span className="flex items-baseline font-black tracking-[-0.04em] text-paper" style={{ fontSize: 'clamp(56px, 10vw, 120px)' }}>
            {word.split('').map((ch, i) => (
              <span key={i} className="ch" style={{ ['--i' as string]: i }}>
                {ch}
              </span>
            ))}
            <span className="ch ml-[0.06em] text-[0.42em]" style={{ ['--i' as string]: 4 }}>
              HQ
            </span>
            <span
              className="ch ml-[0.08em] inline-block bg-signal"
              style={{ ['--i' as string]: 5, width: '0.3em', height: '0.07em' }}
            />
          </span>
        </div>
      </div>
      <IntroCurtainDone />
    </>
  );
}
