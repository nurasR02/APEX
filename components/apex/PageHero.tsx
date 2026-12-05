import type { ReactNode } from 'react';
import NightSteps from './NightSteps';
import { Cursor } from './Logo';

export default function PageHero({
  // kicker is kept in the props for the pages that pass it; it is not shown (no small eyebrow text)
  title,
  accent,
  cursor = false,
  children,
}: {
  kicker: string;
  title: string;
  accent?: string;
  /** blinking red cursor after the accent word */
  cursor?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden pt-32 pb-16 md:pt-44 md:pb-24">
      <NightSteps cx={80} cy={10} count={20} parallax />
      <div className="container-apex relative">
        <h1 className="h-display max-w-4xl text-[44px] md:text-[80px]">
          {title} {accent && <span className="accent-word">{accent}</span>}
          {cursor && <Cursor />}
        </h1>
        {children && <div className="mt-6 max-w-2xl text-[17px] leading-[26px] text-paper/85">{children}</div>}
      </div>
    </section>
  );
}
