import Relief from './Relief';

/** Blinking cursor — the only red element outside the relief. */
export function Cursor({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`cursor-blink inline-block bg-signal align-baseline ${className}`}
      style={{ width: '0.55em', height: '0.12em' }}
    />
  );
}

/** Solid logo for small sizes (header, footer): APEX + HQ_ */
export function LogoSolid({ className = '', tone = 'paper' }: { className?: string; tone?: 'paper' | 'ink' }) {
  const color = tone === 'paper' ? 'text-paper' : 'text-ink';
  return (
    <span className={`inline-flex items-baseline font-black tracking-[-0.04em] ${color} ${className}`} aria-label="Apex HQ">
      <span className="text-[1em] leading-none">APEX</span>
      <span className="ml-[0.06em] text-[0.42em] leading-none">HQ</span>
      <Cursor className="ml-[0.06em]" />
    </span>
  );
}

/** Primary logo — relief on night. Use from 240px wide. */
export function LogoRelief({ className = '', afterIntro = false }: { className?: string; afterIntro?: boolean }) {
  return (
    <div className={`flex items-end ${className}`} role="img" aria-label="Apex HQ">
      <Relief text="APEX" className="h-auto w-[78%]" title="APEX" afterIntro={afterIntro} />
      <span
        aria-hidden
        className="mb-[-0.5%] ml-[1.5%] flex items-baseline font-black leading-none tracking-[-0.04em] text-paper"
        style={{ fontSize: 'clamp(28px, 6.6vw, 104px)' }}
      >
        HQ
        <span
          className="cursor-blink ml-[0.12em] inline-block bg-signal"
          style={{ width: '0.6em', height: '0.13em' }}
        />
      </span>
    </div>
  );
}
