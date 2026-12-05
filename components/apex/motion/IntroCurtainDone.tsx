'use client';

import { useEffect } from 'react';

/** After the intro has played once, skip it for the rest of the visit (also on client navigation). */
export default function IntroCurtainDone() {
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        sessionStorage.setItem('apex-intro', '1');
      } catch {
        /* private mode */
      }
      document.documentElement.dataset.intro = 'off';
    }, 1500);
    return () => window.clearTimeout(t);
  }, []);
  return null;
}
