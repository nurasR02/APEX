import { steps } from './ramp';

/**
 * Section divider: sections are separated by relief steps, not lines.
 * Renders discrete 8px bands from `top` colour to `bottom` colour.
 */
export default function Steps({
  top = '#0B0A12',
  bottom = '#05060A',
  count = 5,
  className = '',
}: {
  top?: string;
  bottom?: string;
  count?: number;
  className?: string;
}) {
  return (
    <div aria-hidden className={`flex flex-col ${className}`}>
      {steps([top, bottom], count).map((c, i) => (
        <div key={i} style={{ background: c, height: 8 }} />
      ))}
    </div>
  );
}
