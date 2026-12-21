/** Static loading state (brandbook: everything else is still — no spinners). */
export default function PlatformLoading({ text = 'Загружаю…' }: { text?: string }) {
  return (
    <div className="container-apex flex min-h-[50svh] items-center">
      <p className="label text-mist">
        {text}
        <span className="cursor-blink ml-2 inline-block h-[2px] w-[0.8em] bg-signal align-baseline" />
      </p>
    </div>
  );
}
