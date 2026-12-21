'use client';

import { useState } from 'react';
import type { ApexEvent } from '@/lib/apex/content';
import EventCard from './EventCard';
import SlotCard from './SlotCard';

type FilterId = 'all' | 'live' | 'soon' | 'archive';

const FILTERS: { id: FilterId; label: string; test: (e: ApexEvent) => boolean }[] = [
  { id: 'all', label: 'Все', test: (e) => e.status !== 'archive' },
  { id: 'live', label: 'Идут сейчас', test: (e) => e.status === 'live' },
  { id: 'soon', label: 'Скоро', test: (e) => e.status !== 'archive' && e.status !== 'live' },
  { id: 'archive', label: 'Архив', test: (e) => e.status === 'archive' },
];

/** Event grid with status filters and counters. Empty filters are hidden. */
export default function EventFilters({ events }: { events: ApexEvent[] }) {
  const [active, setActive] = useState<FilterId>('all');
  const counted = FILTERS.map((f) => ({ ...f, count: events.filter(f.test).length }));
  const total = counted[0].count;
  // hide empty filters and ones that repeat "Все" (e.g. "Скоро" when nothing is live)
  const filters = counted.filter((f) => f.id === 'all' || (f.count > 0 && !(f.id === 'soon' && f.count === total)));
  const current = filters.find((f) => f.id === active) ?? filters[0];
  const list = events.filter(current.test);

  return (
    <div>
      <div role="tablist" aria-label="Фильтр ивентов" className="flex gap-8 overflow-x-auto border-b border-line">
        {filters.map((f) => {
          const on = f.id === current.id;
          return (
            <button
              key={f.id}
              role="tab"
              aria-selected={on}
              aria-controls="events-panel"
              onClick={() => setActive(f.id)}
              className={`-mb-px flex shrink-0 items-baseline gap-2 border-b-2 pb-4 text-[17px] transition-colors ${
                on ? 'border-paper font-semibold text-paper' : 'border-transparent text-paper/85 hover:text-paper'
              }`}
            >
              {f.label}
              <span className="label text-paper/85">{f.count}</span>
            </button>
          );
        })}
      </div>
      <div id="events-panel" role="tabpanel" className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((e) => (
          <EventCard key={e.slug} event={e} />
        ))}
        {current.id === 'all' && <SlotCard />}
      </div>
    </div>
  );
}
