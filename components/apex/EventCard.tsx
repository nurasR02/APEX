import Link from 'next/link';
import type { ApexEvent } from '@/lib/apex/content';
import { statusLabel } from '@/lib/apex/content';
import Relief from './Relief';
import NightSteps from './NightSteps';

export function StatusChip({ event }: { event: ApexEvent }) {
  const cls =
    event.status === 'registration' || event.status === 'live'
      ? 'chip-signal'
      : event.status === 'archive'
        ? 'chip-archive'
        : 'chip-muted';
  return (
    <span className={`chip ${cls}`}>
      {event.status === 'live' && <span className="h-2 w-2 rounded-full bg-ink" />}
      {statusLabel(event)}
    </span>
  );
}

export default function EventCard({ event }: { event: ApexEvent }) {
  const href = event.kind === 'hackathon' ? `/events/${event.slug}` : `/workshops#${event.slug}`;
  const archived = event.status === 'archive';
  return (
    <Link
      href={href}
      id={event.kind === 'workshop' ? event.slug : undefined}
      className={`group flex flex-col border border-line bg-surface transition-colors hover:border-line-strong ${
        archived ? 'opacity-75 hover:opacity-100' : ''
      }`}
    >
      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden">
        <NightSteps cx={28} cy={20} count={18} />
        <Relief text={event.relief} className="relative h-[52%] w-auto max-w-[80%]" animate={false} />
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <p className="label text-paper/85">{event.dateLabel}</p>
        <h3 className="h-section text-2xl text-paper">{event.title}</h3>
        <div className="mt-auto">
          <StatusChip event={event} />
        </div>
      </div>
    </Link>
  );
}
