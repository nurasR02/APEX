import type { Metadata } from 'next';
import PageHero from '@/components/apex/PageHero';
import EventFilters from '@/components/apex/EventFilters';
import NoEventsYet from '@/components/apex/NoEventsYet';
import { EVENTS } from '@/lib/apex/content';

export const metadata: Metadata = { title: 'Ивенты' };

export default function EventsPage() {
  return (
    <>
      <PageHero kicker="Ивенты" title="Куда подниматься" accent="дальше">
        Хакатоны на 24 часа и вечерние воркшопы. Как только объявим первый — он появится здесь.
      </PageHero>
      <section className="pb-24">
        <div className="container-apex">
          {EVENTS.length > 0 ? <EventFilters events={EVENTS} /> : <NoEventsYet what="Первый хакатон" />}
        </div>
      </section>
    </>
  );
}
