import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import NightSteps from '@/components/apex/NightSteps';
import Relief from '@/components/apex/Relief';
import EventTabs from '@/components/apex/EventTabs';
import LiveWidget from '@/components/apex/LiveWidget';
import {
  APEX24_FACTS,
  APEX24_FAQ,
  APEX24_TRACKS,
  EVENTS,
  LINKS,
  ROUTE,
  getEvent,
} from '@/lib/apex/content';

export function generateStaticParams() {
  return EVENTS.filter((e) => e.kind === 'hackathon').map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const e = getEvent(slug);
  return e ? { title: e.title, description: `${e.tagline ?? ''}. ${e.description}` } : {};
}

function Route() {
  return (
    <ol className="divide-y divide-line border-y border-line">
      {ROUTE.map((r) => {
        const peak = 'peak' in r && r.peak;
        return (
          <li key={r.title} className="grid grid-cols-[24px_64px_1fr] items-baseline gap-x-4 gap-y-1 py-5 md:grid-cols-[24px_80px_200px_1fr]">
            <span aria-hidden className={peak ? 'text-signal' : 'text-paper'}>
              {peak ? '●' : '▲'}
            </span>
            <span className={`label ${peak ? 'text-signal' : 'text-paper/85'}`}>{r.time}</span>
            <span className="h-section text-[19px]">{r.title}</span>
            <span className="col-start-3 text-paper/85 md:col-start-auto">{r.text}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = getEvent(slug);
  if (!event || event.kind !== 'hackathon') notFound();

  const tabs = [
    { id: 'route', label: 'Маршрут', content: <Route /> },
    {
      id: 'tracks',
      label: 'Треки',
      content: (
        <ul className="grid gap-6">
          {APEX24_TRACKS.map((t) => (
            <li key={t.code} className="border border-line p-6">
              <p className="label text-paper/85">Трек · {t.code}</p>
              <p className="h-section mt-2 text-2xl">{t.title}</p>
              <p className="mt-3 text-paper/85">{t.text}</p>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: 'jury',
      label: 'Жюри',
      content: (
        <p className="max-w-xl text-paper/85">
          Состав жюри объявим в{' '}
          <a href={LINKS.telegramChannel} className="text-paper underline underline-offset-4">
            канале
          </a>{' '}
          ближе к старту. Демо оценивают в 10:00 второго дня — перед жюри и партнёрами.
        </p>
      ),
    },
    {
      id: 'faq',
      label: 'FAQ',
      content: (
        <div className="divide-y divide-line border-y border-line">
          {APEX24_FAQ.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px] font-semibold">
                {f.q}
                <span className="label text-paper/85 group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl text-paper/85">{f.a}</p>
            </details>
          ))}
        </div>
      ),
    },
  ];

  return (
    <>
      <section className="relative overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24">
        <NightSteps cx={18} cy={30} parallax />
        <div className="container-apex relative grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <Relief text={event.relief} className="h-auto w-full max-w-[420px]" />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="label text-paper/85">{event.kicker}</p>
            <h1 className="h-display mt-4 text-[48px] md:text-[72px]">{event.title}</h1>
            {event.tagline && <p className="accent-word mt-3 text-[24px] text-paper md:text-[30px]">{event.tagline}</p>}
            <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6">
              {APEX24_FACTS.map((f) => (
                <div key={f.label}>
                  <dt className="label text-paper/85">{f.label}</dt>
                  <dd className="mt-1 text-[17px]">{f.value}</dd>
                </div>
              ))}
            </dl>
            <a href={LINKS.registration} className="btn btn-primary mt-10 w-full sm:w-auto">
              Подать заявку →
            </a>
            <p className="label mt-4 text-paper/85">Заявки до 05.12 · 40 команд</p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-apex grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <EventTabs tabs={tabs} />
          </div>
          <aside className="lg:col-span-4">
            <LiveWidget startsAt={event.start} />
          </aside>
        </div>
      </section>
    </>
  );
}
