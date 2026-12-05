/** Ticker band in mono caps. Pauses on hover; static with reduced motion. */
export default function Marquee({ items, className = '' }: { items: string[]; className?: string }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <li key={i} className="label-wide flex items-center whitespace-nowrap px-6 text-paper/85">
          {t}
          <span aria-hidden className="ml-12 text-[9px] text-paper/85">
            ▲
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`marquee overflow-hidden ${className}`}>
      <div className="marquee-track py-5">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
