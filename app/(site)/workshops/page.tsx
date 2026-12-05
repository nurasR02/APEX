import type { Metadata } from 'next';
import PageHero from '@/components/apex/PageHero';
import { StatusChip } from '@/components/apex/EventCard';
import Relief from '@/components/apex/Relief';
import { EVENTS, LINKS } from '@/lib/apex/content';
import NoEventsYet from '@/components/apex/NoEventsYet';

export const metadata: Metadata = { title: 'Воркшопы' };

export default function WorkshopsPage() {
  const workshops = EVENTS.filter((e) => e.kind === 'workshop');
  return (
    <>
      <PageHero kicker="Воркшопы" title="Вечер, ноутбук," accent="практика.">
        Короткие воркшопы между хакатонами: то, что пригодится в 4 утра. Анонсы — в{' '}
        <a href={LINKS.telegramChannel} className="text-paper underline underline-offset-4">
          канале
        </a>
        .
      </PageHero>
      <section className="pb-24">
        {workshops.length === 0 ? (
          <div className="container-apex">
            <NoEventsYet what="Первый воркшоп" />
          </div>
        ) : (
          <ul className="container-apex divide-y divide-line border-y border-line">
            {workshops.map((w) => (
              <li
                key={w.slug}
                id={w.slug}
                className={`grid scroll-mt-28 gap-6 py-10 md:grid-cols-12 md:items-center ${w.status === 'archive' ? 'opacity-70' : ''}`}
              >
                <div className="md:col-span-3">
                  <Relief text={w.relief} className="h-24 w-auto md:h-28" animate={false} />
                </div>
                <div className="md:col-span-6">
                  <p className="label text-paper/85">{w.kicker}</p>
                  <h2 className="h-section mt-2 text-[30px] md:text-[36px]">{w.title}</h2>
                  <p className="mt-3 max-w-lg text-paper/85">{w.description}</p>
                </div>
                <div className="flex flex-col items-start gap-3 md:col-span-3 md:items-end">
                  <span className="label text-paper">{w.dateLabel}</span>
                  <StatusChip event={w} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
