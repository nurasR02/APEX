import { HANDLES, LINKS } from '@/lib/apex/content';
import SlotCard from './SlotCard';
import { Cursor } from './Logo';

/** Shown on /events and /workshops while nothing is announced yet. */
export default function NoEventsYet({ what = 'Первый ивент' }: { what?: string }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <div className="flex min-h-[320px] flex-col border border-line bg-surface p-6 lg:col-span-2">
        <span className="label text-paper/85">Скоро</span>
        <p className="h-section mt-auto text-[28px] md:text-[36px]">
          {what} объявим в канале
          <Cursor />
        </p>
        <p className="mt-3 max-w-md text-paper/85">Дата, формат и регистрация появятся здесь и в Telegram в один день.</p>
        <a href={LINKS.telegramChannel} className="btn btn-primary mt-8 self-start">
          Подписаться на {HANDLES.channel}
        </a>
      </div>
      <SlotCard />
    </div>
  );
}
