import Link from 'next/link';

/** Empty grid cell that invites organisers: "this slot is free". */
export default function SlotCard() {
  return (
    <Link
      href="/partners#host"
      className="group flex min-h-[320px] flex-col border border-dashed border-line-strong p-6 transition-colors hover:border-paper/50"
    >
      <span className="chip chip-archive self-start">Место свободно</span>
      <div className="mt-auto">
        <p className="h-section text-2xl text-paper">Здесь может быть ваш ивент</p>
        <p className="mt-3 text-paper/85">Хакатон, кейс-чемпионат или митап. Разместим анонс на сайте и в канале бесплатно.</p>
        <span className="label mt-6 inline-block text-paper/80 group-hover:text-paper">Разместить ивент →</span>
      </div>
    </Link>
  );
}
