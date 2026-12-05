'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { getProblemById } from '@/lib/problems';
import { SupportedLanguage } from '@/lib/judge0';
import { ENABLE_AI_EVALUATION } from '@/lib/ai/aiToggle';
import { DIFFICULTY_LABEL, LANGUAGE_LABEL, formatSeconds } from '@/lib/apex/platform';
import NightSteps from '@/components/apex/NightSteps';
import Relief from '@/components/apex/Relief';
import PlatformLoading from '@/components/apex/PlatformLoading';
import TextFx from '@/components/apex/motion/TextFx';

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="mt-4 max-h-[420px] overflow-auto border border-line bg-night-0 p-4 font-mono text-[13px] leading-[21px] text-paper md:p-5">
      {code}
    </pre>
  );
}

interface SuccessData {
  problemId: string;
  language: SupportedLanguage;
  code: string;
  executionTime: string;
  memory: number;
  testCasesPassed: number;
  totalTestCases: number;
  timestamp: string;
  timeTaken?: number;
  hintsUsed?: number;
}

interface AiEvaluationResponse {
  enabled: boolean;
  efficiencyScore?: number;
  timeComplexity?: string;
  spaceComplexity?: string;
  keyIssues?: string[];
  recommendation?: string;
  improvedCode?: string;
  error?: string;
}

function SuccessPageContent() {
  const searchParams = useSearchParams();
  const [successData, setSuccessData] = useState<SuccessData | null>(null);
  const [idealSolution, setIdealSolution] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiEvaluationResponse | null>(null);

  useEffect(() => {
    // Get data from URL params (in a real app, this would come from the database)
    const data = searchParams.get('data');
    if (data) {
      try {
        const parsedData = JSON.parse(decodeURIComponent(data));
        setSuccessData(parsedData);
        // Load ideal solution
        loadIdealSolution(parsedData);
      } catch (error) {
        console.error('Error parsing success data:', error);
      }
    }
    setIsLoading(false);
  }, [searchParams]);

  const loadIdealSolution = (data: SuccessData) => {
    try {
      // Get the problem details
      const problem = getProblemById(data.problemId);
      if (!problem) {
        setIdealSolution('Задача не найдена.');
        return;
      }
      
      // Use pre-stored ideal solution in the user's language
      fetch(`/api/solution?problemId=${encodeURIComponent(problem.id)}&language=${encodeURIComponent(data.language)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((body) => setIdealSolution(body?.solution ?? ''))
        .catch(() => setIdealSolution(''));
    } catch (error) {
      console.error('Error loading ideal solution:', error);
      setIdealSolution('Эталонное решение сейчас недоступно.');
    }
  };

  const [copied, setCopied] = useState(false);
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      },
      () => undefined,
    );
  };

  useEffect(() => {
    if (!ENABLE_AI_EVALUATION) return;
    if (!successData) return;
    if (!successData.problemId || !successData.language || !successData.code) return;

    const runEvaluation = async () => {
      setAiLoading(true);
      setAiResult(null);
      try {
        const res = await fetch('/api/ai/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            problemId: successData.problemId,
            language: successData.language,
            code: successData.code,
          }),
        });

        const data = (await res.json().catch(() => ({ enabled: true, error: 'Сервер занят. Попробуйте через минуту.' }))) as AiEvaluationResponse;
        setAiResult(data);
      } catch {
        setAiResult({
          enabled: true,
          error: 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.',
        });
      } finally {
        setAiLoading(false);
      }
    };

    void runEvaluation();
  }, [successData]);

  if (isLoading) return <PlatformLoading text="Разбираю решение…" />;

  if (!successData) {
    return (
      <section className="container-apex py-24">
        <p className="label text-mist">Результат</p>
        <h1 className="h-display mt-4 text-[40px] md:text-[56px]">Нет данных о решении</h1>
        <p className="mt-4 max-w-xl text-mist">Эта страница открывается после отправки решения. Выберите задачу и отправьте код.</p>
        <Button asChild variant="outline" className="mt-8">
          <Link href="/problems">К задачам</Link>
        </Button>
      </section>
    );
  }

  const problem = getProblemById(successData.problemId);
  const langLabel = LANGUAGE_LABEL[successData.language] ?? successData.language;

  return (
    <>
      {/* Result: one thing big — the passed tests in relief */}
      <section className="relative overflow-hidden">
        <NightSteps cx={18} cy={30} count={20} />
        <div className="container-apex relative grid gap-10 py-14 md:py-20 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <Relief text={String(successData.testCasesPassed)} className="h-auto w-full max-w-[280px]" />
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <p className="label text-mist">Задача решена · {langLabel}</p>
            <h1 className="h-display mt-4 text-[40px] md:text-[60px]">
              {problem?.name || successData.problemId} —{' '}
              <TextFx variant="shockwave" delay={300}>
                <span className="accent-word">решена.</span>
              </TextFx>
            </h1>
            <p className="mt-4 text-[17px] text-mist">
              Все тесты пройдены: {successData.testCasesPassed} из {successData.totalTestCases}.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4">
              {[
                { k: 'Время', v: formatSeconds(successData.timeTaken || 0) },
                { k: 'Выполнение', v: `${successData.executionTime} с` },
                { k: 'Память', v: `${successData.memory} КБ` },
                { k: 'Сложность', v: problem ? (DIFFICULTY_LABEL[problem.difficulty] ?? problem.difficulty) : '—' },
              ].map((f) => (
                <div key={f.k}>
                  <dt className="label text-mist">{f.k}</dt>
                  <dd className="mt-1 text-[17px] text-paper">{f.v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/problems">Следующая задача →</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard">В профиль</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="container-apex pb-24 pt-16">
        {/* Problem */}
        {problem && (
          <section className="border-b border-line pb-12">
            <p className="label text-mist">Условие</p>
            <p className="mt-4 max-w-[70ch] text-[16px] leading-[26px] text-paper/90">{problem.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {problem.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          </section>
        )}

        {/* Solutions */}
        <div className="mt-12 grid gap-12 lg:grid-cols-2">
          <section>
            <div className="flex items-center justify-between gap-4">
              <h2 className="h-section text-[22px]">Ваше решение</h2>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(successData.code)}>
                {copied ? 'Скопировано' : 'Скопировать'}
              </Button>
            </div>
            <CodeBlock code={successData.code} />
          </section>
          <section>
            <h2 className="h-section text-[22px] leading-10">Эталонное решение</h2>
            <CodeBlock code={idealSolution} />
          </section>
        </div>

        {/* AI Evaluation */}
        <section className="mt-16 border border-line bg-surface p-6 md:p-8">
          <p className="label text-mist">AI-разбор</p>
          <h2 className="h-section mt-3 text-[26px] md:text-[32px]">Насколько эффективно</h2>
          <div className="mt-6">
            {!ENABLE_AI_EVALUATION ? (
              <p className="text-mist">AI-разбор выключен, чтобы не тратить токены.</p>
            ) : aiLoading ? (
              <p className="label text-mist">
                Разбираю решение
                <span className="cursor-blink ml-2 inline-block h-[2px] w-[0.8em] bg-signal align-baseline" />
              </p>
            ) : aiResult?.error ? (
              <p className="text-scarlet">Не получилось: {aiResult.error}</p>
            ) : aiResult && aiResult.enabled ? (
              <div className="grid gap-8 md:grid-cols-12">
                <div className="md:col-span-4">
                  <span className="num text-[72px]">
                    {typeof aiResult.efficiencyScore === 'number' ? aiResult.efficiencyScore : '—'}
                  </span>
                  <span className="num text-[28px] text-mist">/100</span>
                  <p className="label mt-2 text-mist">Эффективность</p>
                  {(aiResult.timeComplexity || aiResult.spaceComplexity) && (
                    <p className="label mt-6 text-paper">
                      {aiResult.timeComplexity ? `Время ${aiResult.timeComplexity}` : ''}
                      {aiResult.timeComplexity && aiResult.spaceComplexity ? ' · ' : ''}
                      {aiResult.spaceComplexity ? `Память ${aiResult.spaceComplexity}` : ''}
                    </p>
                  )}
                </div>
                <div className="space-y-8 md:col-span-8">
                  {aiResult.keyIssues && aiResult.keyIssues.length > 0 && (
                    <div>
                      <p className="label text-mist">Что поправить</p>
                      <ul className="mt-3 space-y-2">
                        {aiResult.keyIssues.map((k, i) => (
                          <li key={i} className="flex gap-3 text-[15px] leading-[22px] text-paper/90">
                            <span aria-hidden className="pt-[2px] text-[10px] text-mist">▲</span>
                            <span>{k}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {aiResult.recommendation && (
                    <div>
                      <p className="label text-mist">Совет</p>
                      <p className="mt-3 text-[15px] leading-[22px] text-paper/90">{aiResult.recommendation}</p>
                    </div>
                  )}
                  {aiResult.improvedCode && (
                    <div>
                      <p className="label text-mist">Как можно лучше</p>
                      <CodeBlock code={aiResult.improvedCode} />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-mist">AI-разбор недоступен.</p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}

function SuccessPageSkeleton() {
  return <PlatformLoading text="Разбираю решение…" />;
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<SuccessPageSkeleton />}>
      <SuccessPageContent />
    </Suspense>
  );
}
