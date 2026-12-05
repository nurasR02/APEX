'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton, useUser } from '@clerk/nextjs';
import AccountButton from './AccountButton';
import { LogoSolid } from './Logo';

export const PLATFORM_NAV = [
  { href: '/problems', label: 'Задачи', match: ['/problems', '/problem', '/success', '/demo-success'] },
  { href: '/arena', label: 'Арена', match: ['/arena'] },
  { href: '/leaderboard', label: 'Табло', match: ['/leaderboard'] },
  { href: '/dashboard', label: 'Профиль', match: ['/dashboard'] },
] as const;

/** Wide pages (the editor, a live match) use the full width instead of the 96px site margins. */
export function isWidePage(pathname: string) {
  return pathname === '/problem' || pathname.startsWith('/arena/match');
}

/**
 * Practice platform header: a tool, not the marketing site.
 * No red button here — the screen's one red accent belongs to the page (Submit, Start).
 */
export default function PlatformHeader() {
  const pathname = usePathname();
  const { isSignedIn } = useUser();
  const wide = isWidePage(pathname);
  const pad = wide ? 'px-4 md:px-6' : 'container-apex';

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-night">
      <div className={`${pad} flex h-14 items-center gap-6 md:h-16`}>
        <Link href="/" className="text-[20px] md:text-[22px]" aria-label="Apex HQ — на сайт">
          <LogoSolid />
        </Link>

        <nav className="ml-auto hidden items-center gap-8 md:flex" aria-label="Разделы">
          {PLATFORM_NAV.map((item) => {
            const active = item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative py-5 text-[15px] transition-colors hover:text-paper ${
                  active ? 'text-paper after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-paper' : 'text-paper/70'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-4 md:ml-0">
          {isSignedIn ? (
            <UserButton appearance={{ elements: { avatarBox: 'h-8 w-8 rounded-none' } }} />
          ) : (
            <AccountButton tone="ghost" />
          )}
        </div>
      </div>

      {/* Mobile: sections as a scrollable row */}
      <nav className="flex gap-6 overflow-x-auto border-t border-line px-4 md:hidden" aria-label="Разделы">
        {PLATFORM_NAV.map((item) => {
          const active = item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`shrink-0 border-b-2 py-3 text-[15px] ${active ? 'border-paper text-paper' : 'border-transparent text-paper/70'}`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
