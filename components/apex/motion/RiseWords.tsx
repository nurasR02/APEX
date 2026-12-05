import type { CSSProperties } from 'react';

/** Headline that rises word by word after the intro (short headlines only). */
export default function RiseWords({
  text,
  start = 0,
  step = 70,
  className = '',
}: {
  text: string;
  start?: number;
  step?: number;
  className?: string;
}) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <span key={i} className={`rise inline-block ${className}`} style={{ '--d': `${start + i * step}ms` } as CSSProperties}>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  );
}
