'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { NAV } from '@/lib/apex/content';
import { LogoSolid } from './Logo';
import AccountButton from './AccountButton';

export default function SiteHeader({ right }: { right?: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-night">
      <div className="container-apex flex h-16 items-center gap-5 md:h-20 md:gap-7">
        <button
          type="button"
          className="flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-[5px] border-[1.5px] border-paper transition-colors hover:bg-paper/10"
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className={`h-[2px] w-5 bg-paper transition-transform ${open ? 'translate-y-[7px] rotate-45' : ''}`} />
          <span className={`h-[2px] w-5 bg-paper transition-opacity ${open ? 'opacity-0' : ''}`} />
          <span className={`h-[2px] w-5 bg-paper transition-transform ${open ? '-translate-y-[7px] -rotate-45' : ''}`} />
        </button>

        <Link href="/" className="shrink-0 text-[22px] md:text-[26px]" aria-label="Apex HQ — на главную">
          <LogoSolid />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Основная навигация">
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-[15px] transition-colors hover:text-paper ${active ? 'text-paper' : 'text-paper/85'}`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-3">
          {right}
          <span className="hidden items-center gap-3 sm:flex">
            <AccountButton />
          </span>
        </div>
      </div>

      {open && (
        <nav id="site-menu" className="container-apex border-t border-line pb-6" aria-label="Меню">
          <ul className="flex flex-col">
            {NAV.map((item) => (
              <li key={item.href} className="border-b border-line">
                <Link href={item.href} className="h-section flex items-center justify-between py-4 text-2xl">
                  {item.label}
                  <span className="label text-paper/85">→</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3 sm:hidden">
            <AccountButton className="w-full" />
          </div>
        </nav>
      )}
    </header>
  );
}
