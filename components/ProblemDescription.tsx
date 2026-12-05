'use client';

import { Badge } from '@/components/ui/badge';
import { Problem } from '@/lib/problems';
import { DIFFICULTY_LABEL, plural } from '@/lib/apex/platform';

interface ProblemDescriptionProps {
  problem: Problem;
}

export default function ProblemDescription({ problem }: ProblemDescriptionProps) {
  return (
    <div className="space-y-8 p-6 md:p-8">
      <div>
        <p className="label text-mist">
          Задача · {problem.testCases.length} {plural(problem.testCases.length, ['тест', 'теста', 'тестов'])}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="h-section text-[28px] md:text-[32px]">{problem.name}</h1>
          <Badge variant="secondary">{DIFFICULTY_LABEL[problem.difficulty] ?? problem.difficulty}</Badge>
        </div>
      </div>

      <p className="max-w-[62ch] text-[16px] leading-[26px] text-paper">{problem.description}</p>

      <div>
        <h2 className="label text-mist">Пример</h2>
        <dl className="mt-3 grid grid-cols-[96px_1fr] gap-y-3 border border-line bg-night-0 p-4 font-mono text-[14px]">
          <dt className="text-mist">Ввод</dt>
          <dd className="break-all text-paper">{problem.sampleInput}</dd>
          <dt className="text-mist">Вывод</dt>
          <dd className="break-all text-paper">{problem.sampleOutput}</dd>
        </dl>
      </div>

      {problem.tags.length > 0 && (
        <div>
          <h2 className="label text-mist">Темы</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {problem.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-line pt-6">
        <h2 className="label text-mist">Как решать</h2>
        <ol className="mt-4 space-y-3 text-[15px] leading-[22px] text-mist">
          {[
            'Прочитайте условие и пример.',
            'Начните с самого простого случая.',
            '«Запустить» проверит код на примере.',
            '«Отправить» прогонит все тесты и засчитает решение.',
          ].map((t, i) => (
            <li key={t} className="flex gap-4">
              <span className="label w-6 shrink-0 pt-[3px] text-mist">{String(i + 1).padStart(2, '0')}</span>
              <span>{t}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
