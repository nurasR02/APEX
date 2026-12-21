import { identicon } from '@/lib/identicon';

/** The avatar: drawn from the name, the same every time, nothing uploaded. */
export default function Identicon({ name, className = '' }: { name: string; className?: string }) {
  const { cells, colour } = identicon(name);
  return (
    <svg
      viewBox="0 0 7 7"
      className={className}
      role="img"
      aria-label={`Аватар: ${name}`}
      shapeRendering="crispEdges"
    >
      <rect width="7" height="7" fill="#120f1a" />
      {cells.map((on, i) =>
        on ? <rect key={i} x={1 + (i % 5)} y={1 + Math.floor(i / 5)} width="1" height="1" fill={colour} /> : null,
      )}
    </svg>
  );
}
