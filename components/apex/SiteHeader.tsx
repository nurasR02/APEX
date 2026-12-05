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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled || open ? 'bg-night/95 backdrop-blur-sm' : 'bg-transparent'
      }`}
    >
      <div className="container-apex flex h-16 items-center gap-6 md:h-20">
        <Link href="/" className="text-[22px] md:text-[26px]" aria-label="Apex HQ — на главную">
          <LogoSolid />
        </Link>

        <nav className="ml-auto hidden items-center gap-8 md:flex" aria-label="Основная навигация">
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[15px] transition-colors hover:text-paper ${active ? 'text-paper' : 'text-paper/85'}`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3 md:ml-0">
          {right}
          <AccountButton className="hidden sm:inline-flex" />
          <button
            type="button"
            className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] md:hidden"
            aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className={`h-[2px] w-6 bg-paper transition-transform ${open ? 'translate-y-[7px] rotate-45' : ''}`} />
            <span className={`h-[2px] w-6 bg-paper transition-opacity ${open ? 'opacity-0' : ''}`} />
            <span className={`h-[2px] w-6 bg-paper transition-transform ${open ? '-translate-y-[7px] -rotate-45' : ''}`} />
          </button>
        </div>
      </div>

      {open && (
        <nav className="container-apex border-t border-line pb-6 md:hidden" aria-label="Мобильная навигация">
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
          <AccountButton className="mt-6 w-full" />
        </nav>
      )}
    </header>
  );
}
