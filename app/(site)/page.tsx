import type { CSSProperties } from 'react';
import Link from 'next/link';
import NightSteps from '@/components/apex/NightSteps';
import { LogoRelief } from '@/components/apex/Logo';
import Countdown from '@/components/apex/Countdown';
import EventCard from '@/components/apex/EventCard';
import StagesRoute from '@/components/apex/StagesRoute';
import Steps from '@/components/apex/Steps';
import Faq from '@/components/apex/Faq';
import Marquee from '@/components/apex/Marquee';
import SectionNav, { type NavSection } from '@/components/apex/SectionNav';
import NewbieRoute from '@/components/apex/NewbieRoute';
import TrainerDemo from '@/components/apex/demos/TrainerDemo';
import BoardDemo from '@/components/apex/demos/BoardDemo';
import IntroCurtain from '@/components/apex/motion/IntroCurtain';
import TextFx from '@/components/apex/motion/TextFx';
import PortalScene from '@/components/apex/scroll/PortalScene';
import NightScene from '@/components/apex/scroll/NightScene';
import { EVENTS, HANDLES, LINKS, NEXT_PEAK, SITE_FAQ, STAGES } from '@/lib/apex/content';

const SECTIONS: NavSection[] = [
  { id: 'intro', label: 'Введение', hint: 'Что такое Apex HQ' },
  { id: 'inside', label: 'Что внутри', hint: 'Хакатоны, воркшопы, табло, чат' },
  { id: 'build', label: 'Как мы работаем', hint: 'Код важнее слайдов' },
  { id: 'board', label: 'Табло', hint: 'Команды в реальном времени' },
  { id: 'hackathon', label: 'Этапы', hint: 'Регистрация, онлайн, офлайн' },
  { id: 'path', label: 'Путь участника', hint: 'Пять шагов до вершины' },
  { id: 'community', label: 'Сообщество', hint: 'Команда и чат' },
  { id: 'faq', label: 'Вопросы', hint: 'Коротко о главном' },
  { id: 'start', label: 'Старт', hint: 'Анонсы и сотрудничество' },
];

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

const INSIDE = [
  {
    n: '01',
    title: 'Хакатоны',
    text: 'Онлайн-отбор и 24 часа офлайн-финала: команда, менторы и сцена.',
    href: '#hackathon',
    cta: 'Как проходит',
  },
  {
    n: '02',
    title: 'Воркшопы',
    text: 'Вечерние практики между хакатонами: Git, AI-агенты, питч.',
    href: '/workshops',
    cta: 'Расписание',
  },
  {
    n: '03',
    title: 'Табло',
    text: 'Во время финала сайт превращается в табло: коммиты команд и отсчёт до демо.',
    href: '#board',
    cta: 'Посмотреть',
  },
  {
    n: '04',
    title: 'Сообщество',
    text: 'Чат, где собирают команды, ищут дизайнеров и разбирают задачи.',
    href: LINKS.telegramChat,
    cta: 'Открыть чат',
  },
];

export default function HomePage() {
  return (
    <>
      <IntroCurtain />
      <SectionNav sections={SECTIONS} />

      {/* 01 · Intro: the mountain. Relief logo full width, night above. */}
      <section id="intro" className="relative scroll-mt-24 overflow-hidden pt-36 pb-14 md:pt-44 md:pb-20 xl:pt-32">
        <NightSteps cx={22} cy={36} parallax ripple />
        <div className="container-apex relative">
          <div className="fade-late" style={d(0)}>
            <LogoRelief className="w-full max-w-[1100px]" afterIntro />
          </div>

          <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h1 className="h-display text-[38px] md:text-[60px]">
                <TextFx variant="magnet" afterIntro delay={100} text={'Каждый хакатон\xa0—'} />{' '}
                <TextFx
                  variant="slot"
                  afterIntro
                  delay={250}
                  className="accent-word"
                  words={['старт', 'идея', 'ночь', 'демо', 'восхождение.']}
                />
              </h1>
              <p className="rise mt-5 max-w-xl text-[18px] leading-[28px] text-paper/85" style={d(480)}>
                Хакатоны и воркшопы для тех, кто строит. Регистрация, онлайн-отбор и 24 часа офлайн-финала — от идеи до
                демо.
              </p>
              <div className="rise mt-8 flex flex-col gap-3 sm:flex-row" style={d(580)}>
                <a href={LINKS.telegramChannel} className="btn btn-primary arrow-nudge">
                  Следить за анонсами <span className="arrow">→</span>
                </a>
                <a href="#hackathon" className="btn btn-ghost">
                  Как проходит
                </a>
              </div>
              <ul className="rise mt-8 flex flex-wrap gap-x-6 gap-y-2" style={d(680)} aria-label="Коротко">
                {['Онлайн-отбор', '24 часа офлайн', 'Команды 2–4', 'Бесплатно'].map((t) => (
                  <li key={t} className="flex items-center gap-2 text-[16px] font-semibold text-paper/90">
                    <span aria-hidden className="text-[9px] text-paper">
                      ▲
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* Next peak — the main reason to come back */}
            <div className="rise-right lg:col-span-5 lg:ml-auto lg:w-full lg:max-w-[440px]" style={d(640)}>
              {NEXT_PEAK ? (
                <Link
                  href={`/events/${NEXT_PEAK.slug}`}
                  className="lift block border border-line-strong bg-night/85 p-6 hover:border-paper/50"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="label text-paper/85">Следующая вершина</span>
                    <span className="label flex items-center gap-2 text-paper">
                      <span className="h-2 w-2 rounded-full bg-paper" /> Регистрация
                    </span>
                  </div>
                  <p className="h-section mt-4 text-2xl">{NEXT_PEAK.title} · трек AI</p>
                  <div className="mt-5">
                    <Countdown to={NEXT_PEAK.start} />
                  </div>
                  <p className="label mt-5 text-paper/85">14–15.12 · 40 команд · заявки до 05.12</p>
                </Link>
              ) : (
                <a
                  href={LINKS.telegramChannel}
                  className="lift block border border-line-strong bg-night/85 p-6 hover:border-paper/50"
                >
                  <p className="h-section text-[26px]">
                    Первый хакатон — <span className="accent-word">скоро</span>
                  </p>
                  <p className="mt-3 text-paper/80">
                    Дату и регистрацию объявим в канале. Подпишитесь, чтобы не пропустить.
                  </p>
                  <p className="arrow-nudge label mt-5 text-paper">
                    {HANDLES.channel} <span className="arrow">→</span>
                  </p>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Scroll scene: fly into the letter A */}
      <PortalScene
        caption={
          <>
            Что внутри <span className="accent-word">горы?</span>
          </>
        }
      >
        <h2 className="h-display text-[44px] md:text-[80px]">
          Внутри — не лекции.
          <br />
          <span className="accent-word">Внутри — работа.</span>
        </h2>
        <p className="mt-6 max-w-xl text-[20px] leading-[30px] text-paper/90">Команда, код и демо за 24 часа.</p>
      </PortalScene>

      {/* Ticker */}
      <div className="border-y border-line bg-plum">
        <Marquee
          items={[
            'Регистрация',
            'Онлайн-этап',
            'Офлайн-этап',
            '24 часа от идеи до демо',
            'Менторы всю ночь',
            'Команды 2–4',
            'Демо-день',
            'Алматы',
          ]}
        />
      </div>

      {/* 02 · What's inside — light block */}
      <section id="inside" className="scroll-mt-24 bg-paper py-16 text-ink md:py-24">
        <div className="container-apex">
          <h2 data-reveal style={d(80)} className="h-section max-w-3xl text-[36px] md:text-[56px]">
            Всё для подъёма — <span className="accent-word">в одном месте</span>
          </h2>
          <ul className="mt-10 grid gap-px bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
            {INSIDE.map((c, i) => (
              <li key={c.n} data-reveal style={d(120 + i * 110)} className="bg-paper">
                <Link
                  href={c.href}
                  className="lift arrow-nudge group flex h-full flex-col border border-transparent p-6 hover:border-ink sm:min-h-[280px]"
                >
                  <span className="num text-[48px] text-ink sm:text-[64px]">
                    <TextFx variant="blueprint" delay={i * 140} text={c.n} />
                  </span>
                  <span className="h-section mt-4 text-[24px] sm:mt-6">{c.title}</span>
                  <span className="mt-3 flex-1 text-[15px] leading-[22px] text-ink/85">{c.text}</span>
                  <span className="label mt-6 text-ink">
                    {c.cta} <span className="arrow">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 03 · How we work: code over slides (the code panel stays) */}
      <section id="build" className="scroll-mt-24 py-16 md:py-24">
        <div className="container-apex grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <h2 className="h-section text-[36px] md:text-[52px]">
              <TextFx variant="scramble" text={'Меньше слайдов\xa0—'} />{' '}
              <TextFx variant="scramble" delay={350} className="accent-word" text="больше кода" />
            </h2>
            <p data-reveal style={d(160)} className="mt-5 max-w-md text-[17px] leading-[26px] text-paper/85">
              На хакатонах Apex оценивают то, что работает: демо, код и тесты. Не презентацию.
            </p>
            <ul data-reveal style={d(240)} className="mt-6 space-y-2">
              {['Рабочий прототип к демо-дню', 'Менторы рядом всю ночь', 'Жюри смотрит код и демо'].map((t) => (
                <li key={t} className="flex gap-3 text-[16px] text-paper/90">
                  <span aria-hidden className="pt-[3px] text-[9px] text-paper">
                    ▲
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <a data-reveal style={d(320)} href="#hackathon" className="btn btn-ghost arrow-nudge mt-8">
              Как проходит хакатон <span className="arrow">→</span>
            </a>
          </div>
          <div data-reveal="right" style={d(150)} className="lg:col-span-6 lg:col-start-7">
            <TrainerDemo />
          </div>
        </div>
      </section>

      <Steps top="#0B0A12" bottom="#1C0C1A" count={6} />

      {/* 04 · Live board during the offline final */}
      <section id="board" className="scroll-mt-24 bg-plum py-16 md:py-24">
        <div className="container-apex grid gap-12 lg:grid-cols-12 lg:items-center">
          <div data-reveal="left" className="order-2 lg:order-1 lg:col-span-6">
            <BoardDemo />
          </div>
          <div className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8">
            <h2 className="h-section text-[36px] md:text-[52px]">
              <TextFx variant="glitch" text={'Команды в строю\xa0—'} />{' '}
              <TextFx variant="glitch" delay={300} className="accent-word" text="в реальном времени" />
            </h2>
            <p data-reveal style={d(160)} className="mt-5 max-w-md text-[17px] leading-[26px] text-paper/85">
              На офлайн-этапе сайт превращается в табло: коммиты команд, отсчёт до демо и профиль ночи. Следить можно с
              телефона.
            </p>
            <div data-reveal style={d(240)} className="mt-8">
              <Link href="/live" className="btn btn-ghost arrow-nudge">
                Открыть табло <span className="arrow">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Steps top="#1C0C1A" bottom="#05060A" count={6} />

      {/* Events (hidden until the first one is announced) */}
      {EVENTS.length > 0 && (
        <section className="bg-night-0 py-16 md:py-24">
          <div className="container-apex">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <h2 className="h-section text-[32px] md:text-[44px]">
                Куда подниматься <span className="accent-word">дальше</span>
              </h2>
              <Link href="/events" className="label text-paper/80 hover:text-paper">
                Все ивенты →
              </Link>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {EVENTS.map((e, i) => (
                <div key={e.slug} data-reveal style={d(i * 100)}>
                  <EventCard event={e} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Scroll scene: the hackathon night, 18:00 → 10:00 */}
      <NightScene />

      {/* 05 · How the hackathon goes: registration → online → offline */}
      <section id="hackathon" className="scroll-mt-24 bg-night-0 py-16 md:py-24">
        <div className="container-apex">
          <h2 className="h-section text-[36px] md:text-[52px]">
            <TextFx variant="sunset" text={'Три этапа\xa0—'} />{' '}
            <span data-reveal style={d(500)} className="accent-word inline-block">
              одна вершина
            </span>
          </h2>
          <p data-reveal style={d(160)} className="mt-4 max-w-2xl text-[17px] leading-[26px] text-paper/85">
            Сначала заявка, потом отбор из дома, в финале — 24 часа на площадке и демо перед жюри.
          </p>
          <div className="mt-12">
            <StagesRoute stages={STAGES} />
          </div>
          <dl className="mt-14 grid gap-10 sm:grid-cols-3">
            {[
              { n: 3, l: 'этапа до вершины' },
              { n: 24, l: 'часа офлайн-финала' },
              { n: 1, l: 'демо-день и сцена' },
            ].map((s, i) => (
              <div key={s.l} data-reveal style={d(i * 120)} className="border-t border-line pt-6">
                <dt className="sr-only">{s.l}</dt>
                <dd>
                  <span className="num block text-[72px] md:text-[96px]">
                    <TextFx variant="odometer" delay={i * 120} text={String(s.n)} />
                  </span>
                  <span className="mt-3 block text-paper/80">{s.l}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 06 · Newcomer's route — light block */}
      <section id="path" className="scroll-mt-24 bg-paper py-16 text-ink md:py-24">
        <div className="container-apex">
          <h2 data-reveal style={d(80)} className="h-section text-[36px] md:text-[56px]">
            Пять шагов <span className="accent-word">до вершины</span>
          </h2>
          <div className="mt-10">
            <NewbieRoute />
          </div>
        </div>
      </section>

      {/* 07 · Community */}
      <section id="community" className="relative scroll-mt-24 overflow-hidden py-16 md:py-24">
        <div className="container-apex grid gap-10 md:grid-cols-12 md:items-center">
          <div className="md:col-span-6">
            <h2 data-reveal style={d(80)} className="h-section text-[40px] md:text-[60px]">
              Команды нет?
              <br />
              <TextFx variant="type" className="accent-word" text="Найдём в чате" />
            </h2>
            <p data-reveal style={d(160)} className="mt-6 max-w-md text-[17px] leading-[26px] text-paper/85">
              В чате участников собирают команды, ищут дизайнеров и делятся задачами до старта.
            </p>
            <a data-reveal style={d(240)} href={LINKS.telegramChat} className="btn btn-ghost arrow-nudge mt-8">
              Написать в {HANDLES.channel} <span className="arrow">→</span>
            </a>
          </div>
          <ul className="grid grid-cols-3 gap-2 md:col-span-5 md:col-start-8" aria-label="Роли в команде">
            {['Строит', 'Проверяет', 'Рассказывает', 'Дизайнер', 'Бэкенд', 'Фронтенд'].map((r, i) => (
              <li
                key={r}
                data-reveal="scale"
                style={d(i * 80)}
                className="lift flex aspect-square flex-col justify-between border border-line-strong bg-surface p-3 hover:border-paper/60 md:p-4"
              >
                <span className="label text-paper/85">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-[14px] font-semibold leading-tight md:text-[16px]">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 08 · Questions */}
      <section id="faq" className="scroll-mt-24 border-t border-line py-16 md:py-24">
        <div className="container-apex grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 data-reveal style={d(80)} className="h-section text-[36px] md:text-[48px]">
              Коротко о главном
            </h2>
            <p data-reveal style={d(160)} className="mt-4 max-w-sm text-paper/85">
              Не нашли ответ — спросите в{' '}
              <a href={LINKS.telegramChat} className="text-paper underline underline-offset-4">
                чате участников
              </a>
              .
            </p>
          </div>
          <div data-reveal style={d(120)} className="lg:col-span-8">
            <Faq items={SITE_FAQ} />
          </div>
        </div>
      </section>

      <Steps top="#0B0A12" bottom="#1C0C1A" count={6} />

      {/* 09 · Start: announcements + cooperation */}
      <section id="start" className="relative scroll-mt-24 overflow-hidden py-16 md:py-24">
        <NightSteps cx={86} cy={78} count={20} parallax ripple />
        <div className="container-apex relative grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 data-reveal style={d(80)} className="h-display text-[40px] md:text-[64px]">
              Регистрация открывается <TextFx variant="type" delay={300} className="accent-word" text="в канале" />
            </h2>
            <p data-reveal style={d(160)} className="mt-5 max-w-xl text-[17px] leading-[26px] text-paper/85">
              Анонс выходит в Telegram в тот же день, что и на сайте. Подпишитесь, чтобы успеть до дедлайна.
            </p>
            <a
              data-reveal
              style={d(240)}
              href={LINKS.telegramChannel}
              className="btn btn-primary arrow-nudge mt-8 w-full sm:w-auto"
            >
              Подписаться на {HANDLES.channel} <span className="arrow">→</span>
            </a>
          </div>
          <div
            data-reveal="right"
            style={d(200)}
            className="border border-line-strong bg-night p-6 md:p-8 lg:col-span-5"
          >
            <p className="h-section text-2xl md:text-[28px]">Хотите сотрудничать?</p>
            <p className="mt-3 text-paper/80">Пишите в Telegram-бота: расскажите, кто вы и что предлагаете.</p>
            {LINKS.cooperationBot ? (
              <a href={LINKS.cooperationBot} className="btn btn-ghost arrow-nudge mt-6 w-full sm:w-auto">
                Написать в бота <span className="arrow">→</span>
              </a>
            ) : (
              <span className="chip chip-archive mt-6">Ссылка на бота — скоро</span>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
