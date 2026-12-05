import type { ProfileData } from './ProfileView';
import { LEVELS, XP_PER_PROBLEM } from '@/lib/progress';

type Badge = { name: string; what: string; done: boolean; progress?: string };

/** Everything here is worked out from data we already keep — nothing new is stored. */
export function achievementsOf(data: ProfileData): Badge[] {
  const xp = data.totalSolved * XP_PER_PROBLEM;
  const days = data.visitDays.length;
  return [
    { name: 'Первый шаг', what: 'Решить первую задачу', done: data.totalSolved >= 1, progress: `${data.totalSolved} из 1` },
    { name: 'Разогрев', what: 'Решить 5 задач', done: data.totalSolved >= 5, progress: `${data.totalSolved} из 5` },
    { name: 'Все задачи', what: 'Решить все задачи тренажёра', done: data.totalSolved >= data.totalProblems, progress: `${data.totalSolved} из ${data.totalProblems}` },
    { name: 'Три дня подряд', what: 'Серия из трёх дней', done: data.currentStreak >= 3, progress: `${data.currentStreak} из 3` },
    { name: 'Неделя', what: 'Серия из семи дней', done: data.currentStreak >= 7, progress: `${data.currentStreak} из 7` },
    { name: 'Завсегдатай', what: 'Заходить 30 дней', done: days >= 30, progress: `${days} из 30` },
    { name: 'Дуэлянт', what: 'Сыграть матч на арене', done: data.arena.totalMatches >= 1, progress: `${data.arena.totalMatches} из 1` },
    { name: 'Победитель', what: 'Выиграть матч', done: data.arena.wins >= 1, progress: `${data.arena.wins} из 1` },
    { name: 'Точность', what: 'Больше 80% верных отправок', done: data.successRate >= 80 && data.totalSubmissions >= 5, progress: `${data.successRate}%` },
    { name: LEVELS[3].name, what: `Набрать ${LEVELS[3].at} опыта`, done: xp >= LEVELS[3].at, progress: `${xp} из ${LEVELS[3].at}` },
  ];
}

export default function Achievements({ data }: { data: ProfileData }) {
  const badges = achievementsOf(data);
  const done = badges.filter((b) => b.done).length;

  return (
    <section>
      <p className="text-[18px] text-paper">
        Открыто <span className="num text-[24px]">{done}</span> из {badges.length}
      </p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {badges.map((b) => (
          <li key={b.name} className={`flex items-start gap-4 border p-5 ${b.done ? 'border-line-strong bg-plum' : 'border-line bg-night'}`}>
            <span
              aria-hidden
              className={`mt-1 h-3 w-3 shrink-0 ${b.done ? 'bg-signal' : 'border-[1.5px] border-paper/85'}`}
            />
            <span className="min-w-0">
              <span className={`block text-[17px] font-semibold ${b.done ? 'text-paper' : 'text-paper/85'}`}>{b.name}</span>
              <span className="mt-1 block text-[15px] text-paper/85">{b.what}</span>
              {!b.done && b.progress && <span className="label mt-2 block text-paper/85">{b.progress}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
