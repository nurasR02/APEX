import type { Metadata } from 'next';
import PageHero from '@/components/apex/PageHero';
import CountUp from '@/components/apex/CountUp';
import { LINKS } from '@/lib/apex/content';

export const metadata: Metadata = { title: 'Партнёрам' };

const FORMATS = [
  { n: '01', title: 'Трек', text: 'Ваша задача — отдельный трек. Команды строят решение за 24 часа и показывают демо.' },
  { n: '02', title: 'Менторы', text: 'Ваши инженеры рядом с командами всю ночь. Лучший способ увидеть, как люди работают.' },
  { n: '03', title: 'Сцена', text: 'Слово на старте и место в жюри на демо-дне в 10:00.' },
  { n: '04', title: 'Призы', text: 'Призовой фонд, гранты, стажировки или доступ к вашему продукту.' },
];

export default function PartnersPage() {
  return (
    <>
      <PageHero kicker="Партнёрам" title="Встретьте тех," accent="кто строит.">
        За сутки вы увидите, как команды проходят путь от идеи до работающего прототипа — и кто из них дошёл до вершины.
      </PageHero>

      <section className="pb-20">
        <dl className="container-apex grid gap-10 border-y border-line py-12 sm:grid-cols-3">
          {[
            { n: 24, l: 'часа работы' },
            { n: 40, l: 'команд на ивент' },
            { n: 1, l: 'демо-день перед жюри' },
          ].map((s) => (
            <div key={s.l}>
              <dt className="sr-only">{s.l}</dt>
              <dd>
                <CountUp value={s.n} className="num block text-[72px] md:text-[96px]" />
                <span className="mt-3 block text-paper/85">{s.l}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="pb-24">
        <div className="container-apex">
          <h2 className="h-section text-[32px] md:text-[44px]">Форматы участия</h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FORMATS.map((f) => (
              <li key={f.n} className="border border-line bg-surface p-6">
                <span className="label text-paper/85">{f.n}</span>
                <p className="h-section mt-6 text-2xl">{f.title}</p>
                <p className="mt-3 text-paper/85">{f.text}</p>
              </li>
            ))}
          </ul>
          <div id="host" className="mt-16 flex scroll-mt-28 flex-col items-start gap-6 border border-line-strong p-8 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="h-section text-[26px]">Обсудим участие</p>
              <p className="mt-2 text-paper/85">Напишите в Telegram — пришлём партнёрский пакет. Анонс своего ивента разместим бесплатно.</p>
            </div>
            <a href={LINKS.telegramChannel} className="btn btn-primary">
              Написать →
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
