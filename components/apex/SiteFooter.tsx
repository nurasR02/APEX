import Link from 'next/link';
import { HANDLES, LINKS, NAV, SHOW_EVENTS } from '@/lib/apex/content';
import { LogoSolid } from './Logo';

export default function SiteFooter() {
  return (
    <footer className="relative bg-night-0">
      <div className="container-apex grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <LogoSolid className="text-[40px]" />
          <p className="mt-6 max-w-sm text-paper/85">
            Хакатоны, ивенты и воркшопы для тех, кто строит. От заката — через ночь — к вершине.
          </p>
        </div>

        <div className="md:col-span-3">
          <p className="mb-4 text-[16px] font-semibold text-paper">Разделы</p>
          <ul className="space-y-2">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-paper/85 hover:text-paper">
                  {n.label}
                </Link>
              </li>
            ))}
            {SHOW_EVENTS && (
              <li>
                <Link href="/live" className="text-paper/85 hover:text-paper">
                  Табло
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div className="md:col-span-4">
          <p className="mb-4 text-[16px] font-semibold text-paper">Связь</p>
          <ul className="space-y-2">
            <li>
              <a href={LINKS.telegramChannel} className="text-paper/85 hover:text-paper">
                {HANDLES.channel} — основной канал
              </a>
            </li>
            <li>
              <a href={LINKS.telegramNews} className="text-paper/85 hover:text-paper">
                {HANDLES.news} — новости IT и AI
              </a>
            </li>
            <li>
              <a href={LINKS.instagram} className="text-paper/85 hover:text-paper">
                {HANDLES.instagram} — Instagram
              </a>
            </li>
            <li>
              <a href={LINKS.email} className="text-paper/85 hover:text-paper">
                {HANDLES.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="container-apex border-t border-line py-6">
        <span className="label text-paper/85">© {new Date().getFullYear()} Apex HQ</span>
      </div>
    </footer>
  );
}
