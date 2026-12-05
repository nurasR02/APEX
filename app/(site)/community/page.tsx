import type { Metadata } from 'next';
import PageHero from '@/components/apex/PageHero';
import { Cursor } from '@/components/apex/Logo';
import { HANDLES, LINKS, TEAM_GUIDE } from '@/lib/apex/content';

export const metadata: Metadata = { title: 'Сообщество' };

const CHANNELS = [
  {
    label: 'Telegram · канал',
    handle: HANDLES.channel,
    href: LINKS.telegramChannel,
    text: 'Анонсы, регистрация, итоги.',
  },
  { label: 'Telegram · новости', handle: HANDLES.news, href: LINKS.telegramNews, text: 'Новости IT и AI — коротко.' },
  {
    label: 'Instagram',
    handle: HANDLES.instagram,
    href: LINKS.instagram,
    text: 'Посты, сторис и live во время хакатона.',
  },
  { label: 'Почта', handle: HANDLES.email, href: LINKS.email, text: 'Вопросы, партнёрство и пресса.' },
];

export default function CommunityPage() {
  return (
    <>
      <PageHero kicker="Сообщество" title="Команды нет?" accent="Найдём в чате" cursor>
        Хакатон начинается раньше старта: в чате участников собирают команды, ищут дизайнеров и делятся задачами.
      </PageHero>

      <section className="pb-20">
        <div className="container-apex grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CHANNELS.map((c) => (
            <a
              key={c.handle}
              href={c.href}
              className="group flex flex-col border border-line bg-surface p-6 transition-colors hover:border-line-strong"
            >
              <span className="label text-paper/85">{c.label}</span>
              <span className="h-section mt-6 break-words text-[22px] xl:text-[24px]">
                {c.handle.replace(/(.)@/, '$1@\u200b')}
              </span>
              <span className="mt-2 text-paper/85">{c.text}</span>
              <span className="label mt-8 text-paper/80 group-hover:text-paper">Открыть →</span>
            </a>
          ))}
        </div>
      </section>

      <section className="bg-paper py-20 text-ink md:py-28">
        <div className="container-apex">
          <h2 className="h-section text-[36px] md:text-[52px]">
            Как собрать команду <span className="accent-word">за 30 минут</span>
          </h2>
          <ol className="mt-12 grid gap-px bg-ink/10 md:grid-cols-4">
            {TEAM_GUIDE.map((g) => (
              <li key={g.n} className="flex flex-col bg-paper p-6 md:min-h-[280px]">
                <span className="num text-[56px] text-ink">{g.n}</span>
                <span className="h-section mt-6 text-[20px]">{g.title}</span>
                <span className="mt-3 text-ink/85">{g.text}</span>
              </li>
            ))}
          </ol>
          <a href={LINKS.telegramChat} className="btn btn-primary mt-12">
            Собери команду
            <Cursor className="!bg-ink" />
          </a>
        </div>
      </section>
    </>
  );
}
