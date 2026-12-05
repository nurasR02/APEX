/**
 * Apex HQ site content. Edit this file to add events, change dates or links.
 * Times are Almaty (UTC+05:00).
 */

export const LINKS = {
  telegramChannel: 'https://t.me/APEXHQLAB',
  telegramNews: 'https://t.me/Apexhqnews',
  // TODO: no participants' chat yet — the main channel stands in until there is one
  telegramChat: 'https://t.me/APEXHQLAB',
  instagram: 'https://instagram.com/apexhqlab',
  email: 'mailto:apexhqlab@gmail.com',
  // TODO: replace with the real registration form (Google Form, Tally, etc.)
  registration: 'https://t.me/APEXHQLAB',
  // TODO: the cooperation bot's link (t.me/<username>) — empty until the username is decided
  cooperationBot: '',
} as const;

/**
 * Events are hidden until the first one is announced. Set to true to bring back
 * the event cards, /events, /workshops, the countdown and the scoreboard.
 */
export const SHOW_EVENTS = false;

/** How the contacts are written on the page. */
export const HANDLES = {
  channel: 't.me/APEXHQLAB',
  news: 't.me/Apexhqnews',
  instagram: '@apexhqlab',
  email: 'apexhqlab@gmail.com',
} as const;

export const NAV: { href: string; label: string }[] = SHOW_EVENTS
  ? [
      { href: '/events', label: 'Ивенты' },
      { href: '/workshops', label: 'Воркшопы' },
      { href: '/community', label: 'Сообщество' },
      { href: '/partners', label: 'Партнёрам' },
    ]
  : [
      { href: '/#hackathon', label: 'Как проходит' },
      { href: '/community', label: 'Сообщество' },
      { href: '/partners', label: 'Партнёрам' },
    ];

export type EventStatus = 'registration' | 'seats' | 'free' | 'live' | 'archive';

export type ApexEvent = {
  slug: string;
  kind: 'hackathon' | 'workshop';
  /** short word / number rendered in relief on the card (1–3 characters) */
  relief: string;
  title: string;
  /** e.g. "ХАКАТОН · ТРЕК AI · N° 01" */
  kicker: string;
  /** card top line, e.g. "14–15.12 · 24 ЧАСА" */
  dateLabel: string;
  start: string; // ISO
  end: string; // ISO
  status: EventStatus;
  seats?: number;
  tagline?: string;
  description: string;
};

/** Draft events (examples from the brandbook). Shown only when SHOW_EVENTS is true. */
const DRAFT_EVENTS: ApexEvent[] = [
  {
    slug: 'apex-24',
    kind: 'hackathon',
    relief: '24',
    title: 'Apex 24',
    kicker: 'Хакатон · трек AI · N° 01',
    dateLabel: '14–15.12 · 24 часа',
    start: '2026-12-14T10:00:00+05:00',
    end: '2026-12-15T10:00:00+05:00',
    status: 'registration',
    tagline: 'От идеи до демо за сутки',
    description:
      '40 команд, 24 часа, менторы рядом всю ночь. В 10:00 — демо перед жюри и партнёрами.',
  },
  {
    slug: 'git-bez-boli',
    kind: 'workshop',
    relief: 'Git',
    title: 'Git без боли',
    kicker: 'Воркшоп · четверг',
    dateLabel: 'ЧТ · 10.12 · 19:00',
    start: '2026-12-10T19:00:00+05:00',
    end: '2026-12-10T21:00:00+05:00',
    status: 'free',
    description: 'Ветки, ребейз и как не потерять работу в 4 утра. Принеси ноутбук.',
  },
  {
    slug: 'agenty-na-praktike',
    kind: 'workshop',
    relief: 'AI',
    title: 'Агенты на практике',
    kicker: 'Воркшоп · 28.11',
    dateLabel: 'Воркшоп · 28.11',
    start: '2026-11-28T19:00:00+05:00',
    end: '2026-11-28T21:00:00+05:00',
    status: 'archive',
    description: 'Воркшоп про AI-агентов. Прошёл — следите за следующими в канале.',
  },
];

export const STATUS_LABEL: Record<EventStatus, string> = {
  registration: 'Регистрация',
  seats: 'Мест',
  free: 'Вход свободный',
  live: 'Live',
  archive: 'Архив',
};

export function statusLabel(e: ApexEvent) {
  if (e.status === 'seats' && e.seats != null) return `Мест: ${e.seats}`;
  return STATUS_LABEL[e.status];
}

export function getEvent(slug: string) {
  return EVENTS.find((e) => e.slug === slug);
}

export const EVENTS: ApexEvent[] = SHOW_EVENTS ? DRAFT_EVENTS : [];

export const NEXT_PEAK: ApexEvent | undefined = EVENTS.find((e) => e.status !== 'archive');

/** Hackathon route — the ascent. `h` = hour offset from start. */
export const ROUTE = [
  { time: '10:00', h: 0, title: 'Старт', text: 'Регистрация команд, выбор трека' },
  { time: '13:00', h: 3, title: 'Идея', text: 'Короткая защита у менторов' },
  { time: '22:00', h: 12, title: 'MVP', text: 'Первый работающий билд' },
  { time: '07:00', h: 21, title: 'Feature freeze', text: 'Код заморожен, готовим демо' },
  { time: '10:00', h: 24, title: 'Вершина', text: 'Демо перед жюри и партнёрами', peak: true },
] as const;

export const ASCENT_MARKERS = [
  { h: 0, label: 'Старт' },
  { h: 3, label: 'Идея' },
  { h: 7, label: 'Команда в потоке' },
  { h: 12, label: 'MVP' },
  { h: 16, label: 'Ночь' },
  { h: 21, label: 'Feature freeze' },
  { h: 24, label: 'Демо', peak: true },
] as const;

export const APEX24_FACTS = [
  { label: 'Когда', value: '14–15 декабря' },
  { label: 'Формат', value: '24 часа, офлайн' },
  { label: 'Команды', value: '2–4 человека' },
  { label: 'Призы', value: 'Фонд объявим' },
] as const;

export const APEX24_TRACKS = [
  {
    code: 'AI',
    title: 'Трек AI',
    text: 'Основной трек Apex 24. Подробности задач объявим в канале перед стартом.',
  },
] as const;

export const APEX24_FAQ = [
  {
    q: 'Кто может участвовать?',
    a: 'Все, кто строит: разработчики, дизайнеры, продакты. Команда — от 2 до 4 человек.',
  },
  {
    q: 'У меня нет команды',
    a: 'Напишите нам в Telegram t.me/APEXHQLAB — поможем собрать команду до старта.',
  },
  {
    q: 'До какого числа регистрация?',
    a: 'Заявки принимаем до 05.12. Мест — 40 команд.',
  },
  {
    q: 'Что взять с собой?',
    a: 'Ноутбук, зарядку и то, без чего вы не переживёте ночь. Менторы будут рядом все 24 часа.',
  },
  {
    q: 'Как оценивают?',
    a: 'В 10:00 второго дня — демо перед жюри и партнёрами. Демо — это половина оценки, поэтому решите, кто питчит, с первого часа.',
  },
] as const;

/** Hackathon stages (home page). Dates go to the channel first. */
export const STAGES = [
  {
    n: '01',
    title: 'Регистрация',
    when: 'Онлайн · форма',
    text: 'Соберите команду из 2–4 человек и подайте заявку. Форма и дедлайн — в канале.',
  },
  {
    n: '02',
    title: 'Онлайн-этап',
    when: 'Из дома · отбор',
    text: 'Отборочное задание решаете удалённо. Лучшие команды проходят в финал.',
  },
  {
    n: '03',
    title: 'Офлайн-этап',
    when: '24 часа · площадка',
    text: 'Финал на площадке: 24 часа работы, менторы рядом и демо перед жюри.',
  },
];

/** General questions on the home page. */
export const SITE_FAQ = [
  {
    q: 'Что такое Apex HQ?',
    a: 'Штаб хакатонов, ивентов и воркшопов в Алматы. Здесь — расписание, регистрация и табло во время хакатона.',
  },
  {
    q: 'Как попасть на хакатон?',
    a: 'Подайте заявку, когда откроется регистрация, и пройдите онлайн-этап. Лучшие команды попадают на офлайн-финал. Анонс — в канале t.me/APEXHQLAB, команда — от 2 до 4 человек.',
  },
  {
    q: 'Как найти команду?',
    a: 'Напишите в Telegram t.me/APEXHQLAB: кто вы и что умеете. Поможем найти команду до старта.',
  },
  {
    q: 'Сколько стоит участие?',
    a: 'Хакатоны и воркшопы бесплатные. Нужны ноутбук и готовность не спать.',
  },
  {
    q: 'Как разместить свой ивент?',
    a: 'Напишите нам в Telegram: дата, формат, аудитория. Разместим анонс на сайте и в канале бесплатно.',
  },
] as const;

/** Team-building guide (from the Instagram carousel). */
export const TEAM_GUIDE = [
  {
    n: '01',
    title: 'Не ищите идеальных',
    text: 'Ищите тех, кто готов не спать ради одной работающей штуки.',
  },
  {
    n: '02',
    title: 'Один строит, второй проверяет, третий рассказывает',
    text: 'Три роли важнее трёх сеньоров.',
  },
  {
    n: '03',
    title: 'Питч — с первого часа',
    text: 'Кто будет говорить на сцене, решайте сразу. Демо — это половина оценки.',
  },
  {
    n: '04',
    title: 'Команды нет?',
    text: 'Напишите в чат участников, кто вы и что умеете. Команды собираются там до старта.',
  },
] as const;

/**
 * Live scoreboard during a hackathon. Organisers update this (or wire it to an API)
 * while the event runs. While `isLive` is false the site shows a countdown instead.
 */
export const LIVE = {
  isLive: false,
  hour: 0,
  commits: 0,
  /** cumulative commits per hour, index = hour */
  profile: [] as number[],
  teams: [] as { name: string; commits: number }[],
};
