'use client';

interface TerminalProps {
  output: string;
}

/** Output panel: night background, mono text. Failed lines (✗ / Ошибка) are marked in scarlet. */
export default function Terminal({ output }: TerminalProps) {
  return (
    <div className="h-full overflow-auto bg-night-0 p-4 font-mono text-[14px] leading-[22px] text-paper md:p-6">
      <p className="label mb-4 text-mist">Вывод</p>
      {output ? (
        <div className="whitespace-pre-wrap">
          {output.split('\n').map((line, i) => (
            <div
              key={i}
              className={
                /^(✗|Ошибка|Error)/.test(line) ? 'text-scarlet' : /^✓/.test(line) ? 'text-paper' : 'text-paper/85'
              }
            >
              {line || ' '}
            </div>
          ))}
          <p className="mt-4 text-mist">
            <span className="cursor-blink inline-block h-[2px] w-[0.6em] bg-signal align-baseline" />
          </p>
        </div>
      ) : (
        <p className="max-w-md text-mist">
          «Запустить» — проверить код на примере. «Отправить» — прогнать все тесты и засчитать решение.
        </p>
      )}
    </div>
  );
}
