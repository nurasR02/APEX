import type { Metadata } from 'next';
import NightSteps from '@/components/apex/NightSteps';
import Countdown from '@/components/apex/Countdown';
import { Sparkline } from '@/components/apex/LiveWidget';
import { LIVE, NEXT_PEAK } from '@/lib/apex/content';

export const metadata: Metadata = { title: 'Табло' };

/** During a hackathon the site becomes a scoreboard: countdown to the peak, commit profile, teams. */
export default function LivePage() {
  const teams = [...LIVE.teams].sort((a, b) => b.commits - a.commits);
  return (
    <section className="relative min-h-[100svh] overflow-hidden pt-28 pb-20 md:pt-36">
      <NightSteps cx={70} cy={25} parallax />
      <div className="container-apex relative">
        <div className="flex items-center justify-between">
          <span className={`chip ${LIVE.isLive ? 'chip-signal' : 'chip-muted'}`}>
            <span className={`h-2 w-2 rounded-full ${LIVE.isLive ? 'bg-ink' : 'bg-mist'}`} /> Live
          </span>
          <span className="label text-paper/85">
            {LIVE.isLive ? `Час ${LIVE.hour} / 24` : NEXT_PEAK ? `${NEXT_PEAK.title} · 14–15.12` : 'Табло'}
          </span>
        </div>

        {LIVE.isLive && NEXT_PEAK ? (
          <div className="mt-12 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Countdown to={NEXT_PEAK.end} size="lg" />
              <p className="accent-word mt-3 text-[22px]">до вершины</p>
              <Sparkline data={LIVE.profile} className="mt-12 h-auto w-full" />
              <p className="label mt-4 text-paper/85">{LIVE.commits.toLocaleString('ru-RU')} коммитов</p>
            </div>
            <ol className="divide-y divide-line border-y border-line lg:col-span-5">
              {teams.map((t, i) => (
                <li key={t.name} className="grid grid-cols-[40px_1fr_auto] items-baseline py-4">
                  <span className={`label ${i === 0 ? 'text-signal' : 'text-paper/85'}`}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[17px] font-semibold">{t.name}</span>
                  <span className="label text-paper/85">{t.commits} ком.</span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div className="mt-16">
            {NEXT_PEAK ? (
              <>
                <p className="label text-paper/85">До старта</p>
                <div className="mt-4">
                  <Countdown to={NEXT_PEAK.start} size="lg" />
                </div>
              </>
            ) : (
              <h1 className="h-display max-w-3xl text-[40px] md:text-[64px]">
                Табло включится <span className="accent-word">на первом хакатоне</span>
              </h1>
            )}
            <p className="mt-10 max-w-xl text-[17px] text-paper/85">
              Во время хакатона эта страница превращается в табло: отсчёт до вершины, профиль коммитов и команды в
              строю.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
