'use client';

import { useState, useEffect, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { DIFFICULTY_LABEL } from '@/lib/apex/platform';
import CodeEditor from '@/components/CodeEditor';
import Terminal from '@/components/Terminal';
import ProblemDescription from '@/components/ProblemDescription';
import type { SupportedLanguage } from '@/lib/judge0';
import { getProblemById } from '@/lib/problems';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@/lib/hooks/useUser';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';

type View = 'problem' | 'editor' | 'output';

function ProblemPageContent() {
  const router = useRouter();
  const { userId } = useUser();
  const submitSolution = useMutation(api.submissions.submitSolution);
  
  const [language, setLanguage] = useState<SupportedLanguage>('python');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [hintsUsed] = useState(0);
  const [view, setView] = useState<View>('problem');

  // Get problem ID from URL params
  const searchParams = useSearchParams();
  const problemId = searchParams.get('id') || 'sleep-in'; // Default to sleep-in if no ID provided
  const problem = getProblemById(problemId);

  // Start timing when component mounts
  useEffect(() => {
    setStartTime(Date.now());
  }, []);

  // Initialize code with default code when problem loads
  useEffect(() => {
    if (problem && problem.defaultCode && problem.defaultCode[language]) {
      setCode(problem.defaultCode[language]);
    }
  }, [problem, language]);
  
  if (!problem) {
    return (
      <section className="container-apex py-24">
        <p className="label text-mist">Задача</p>
        <h1 className="h-display mt-4 text-[40px] md:text-[56px]">Такой задачи нет</h1>
        <p className="mt-4 max-w-xl text-mist">Ссылка устарела или задача переехала. Выберите другую из списка.</p>
        <Link href="/problems" className="btn btn-ghost mt-8">
          К задачам
        </Link>
      </section>
    );
  }

  const handleRunCode = async () => {
    if (!code.trim()) {
      setOutput('Сначала напишите код.');
      return;
    }

    setIsRunning(true);
    setOutput('Запускаю на примере…\n');
    setView('output');

    try {
      // Use the first test case for running
      const testCase = problem.testCases[0];
      const response = await fetch('/api/judge0/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language,
          stdin: testCase.input,
        }),
      });

      const result = await response.json().catch(() => ({ error: 'Сервер занят. Попробуйте через минуту.' })) as {
        output?: string
        error?: string | null
        executionTime?: string
        memory?: number
      };

      if (!response.ok || result.error) {
        setOutput(`Ошибка: ${result.error || 'не удалось запустить код'}\n`);
      } else {
        setOutput(
          `Ввод: ${testCase.input}\nВывод: ${result.output}\nОжидалось: ${testCase.expectedOutput}\nВремя: ${result.executionTime} с\nПамять: ${result.memory} КБ`,
        );
      }
    } catch (error) {
      setOutput(`Ошибка запуска: ${error instanceof Error ? error.message : 'проверьте соединение и попробуйте ещё раз.'}\n`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!code.trim()) {
      setOutput('Сначала напишите код.');
      return;
    }

    setIsRunning(true);
    setOutput('Прогоняю все тесты…\n');
    setView('output');

    try {
      const response = await fetch('/api/judge0/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language,
          testCases: problem.testCases,
        }),
      });

      const testResults = await response.json().catch(() => ({ error: 'Сервер занят. Попробуйте через минуту.' })) as {
        passed: number
        total: number
        results: Array<{
          input: string
          expectedOutput: string
          actualOutput: string
          passed: boolean
          error?: string
          executionTime?: string
          memory?: number
        }>
      };

      if (!response.ok) {
        const message = (testResults as unknown as { error?: string }).error;
        throw new Error(message || 'не удалось проверить код. Попробуйте ещё раз.');
      }

      let outputText = `Тесты: ${testResults.passed} из ${testResults.total}\n\n`;

      testResults.results.forEach((result, index) => {
        outputText += result.passed ? `✓ Тест ${index + 1}\n` : `✗ Тест ${index + 1} не пройден\n`;
        outputText += `  Ввод: ${result.input}\n`;
        outputText += `  Ожидалось: ${result.expectedOutput}\n`;
        outputText += `  Получено: ${result.actualOutput}\n`;
        if (result.error) {
          outputText += `  Ошибка: ${result.error}\n`;
        }
        outputText += '\n';
      });

      if (testResults.passed === testResults.total) {
        outputText += '✓ Все тесты пройдены. Засчитываю решение…\n';
        setOutput(outputText);
        
        // Calculate time taken
        const timeTaken = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;
        
        // Record submission in Convex
        if (userId) {
          try {
            await submitSolution({
              userId,
              problemId: problem.id,
              isCorrect: true,
              timeTaken,
              hintsUsed,
              code,
              language,
              executionTime: testResults.results[0]?.executionTime || '0.001',
              memory: testResults.results[0]?.memory || 0,
            });
          } catch (error) {
            console.error('Failed to record submission:', error);
          }
        }
        
        // Redirect to success page with data
        const successData = {
          problemId: problem.id,
          language: language,
          code: code,
          executionTime: testResults.results[0]?.executionTime || '0.001',
          memory: testResults.results[0]?.memory || 0,
          testCasesPassed: testResults.passed,
          totalTestCases: testResults.total,
          timestamp: new Date().toISOString(),
          timeTaken,
          hintsUsed,
        };
        
        const encodedData = encodeURIComponent(JSON.stringify(successData));
        router.push(`/success?data=${encodedData}`);
        return;
      } else {
        outputText += '✗ Есть непройденные тесты. Исправьте решение и отправьте снова.\n';
        
        // Record failed submission in Convex
        if (userId) {
          try {
            await submitSolution({
              userId,
              problemId: problem.id,
              isCorrect: false,
              timeTaken: startTime ? Math.round((Date.now() - startTime) / 1000) : 0,
              hintsUsed,
              code,
              language,
            });
          } catch (error) {
            console.error('Failed to record submission:', error);
          }
        }
      }

      setOutput(outputText);
    } catch (error) {
      setOutput(`Ошибка отправки: ${error instanceof Error ? error.message : 'проверьте соединение и попробуйте ещё раз.'}\n`);
    } finally {
      setIsRunning(false);
    }
  };

  const isActive = (id: View, desktop: boolean) => view === id || (desktop && id === 'editor' && view === 'problem');
  const tab = (id: View, label: string, desktop = false) => (
    <button
      key={id}
      type="button"
      role="tab"
      aria-selected={isActive(id, desktop)}
      onClick={() => setView(id)}
      className={`-mb-px border-b-2 py-3 text-[15px] transition-colors ${
        isActive(id, desktop) ? 'border-signal font-semibold text-paper' : 'border-transparent text-mist hover:text-paper'
      }`}
    >
      {label}
    </button>
  );

  const actions = (
    <>
      <Button variant="outline" size="sm" onClick={handleRunCode} disabled={isRunning}>
        {isRunning ? 'Запускаю…' : 'Запустить'}
      </Button>
      <Button size="sm" onClick={handleSubmitCode} disabled={isRunning}>
        {isRunning ? 'Проверяю…' : 'Отправить'}
      </Button>
    </>
  );

  return (
    <div className="flex h-[calc(100svh-6.5rem)] flex-col md:h-[calc(100svh-4rem)]">
      {/* Toolbar */}
      <div className="flex h-14 shrink-0 items-center gap-4 border-b border-line px-4 md:px-6">
        <Link href="/problems" className="label hidden text-mist hover:text-paper md:inline">
          ← Задачи
        </Link>
        <span className="hidden h-5 w-px bg-line md:block" />
        <p className="truncate text-[15px] font-semibold">{problem.name}</p>
        <Badge variant="secondary" className="hidden sm:inline-flex">
          {DIFFICULTY_LABEL[problem.difficulty] ?? problem.difficulty}
        </Badge>
        <div className="ml-auto flex items-center gap-2">
          <Select value={language} onValueChange={(value) => setLanguage(value as SupportedLanguage)}>
            <SelectTrigger className="w-[132px]" aria-label="Язык">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="python">Python</SelectItem>
              <SelectItem value="javascript">JavaScript</SelectItem>
              <SelectItem value="java">Java</SelectItem>
              <SelectItem value="cpp">C++</SelectItem>
            </SelectContent>
          </Select>
          <div className="hidden gap-2 lg:flex">{actions}</div>
        </div>
      </div>

      {/* Mobile: problem / code / output as tabs */}
      <div role="tablist" aria-label="Панели" className="flex shrink-0 gap-6 border-b border-line px-4 lg:hidden">
        {tab('problem', 'Условие')}
        {tab('editor', 'Код')}
        {tab('output', 'Вывод')}
      </div>

      <div className="flex min-h-0 flex-1">
        <div className={`${view === 'problem' ? 'block' : 'hidden'} w-full overflow-auto lg:block lg:w-1/2 lg:border-r lg:border-line`}>
          <ProblemDescription problem={problem} />
        </div>

        <div className={`${view === 'problem' ? 'hidden' : 'flex'} min-w-0 flex-1 flex-col lg:flex lg:w-1/2`}>
          <div role="tablist" aria-label="Панели" className="hidden shrink-0 gap-6 border-b border-line px-6 lg:flex">
            {tab('editor', 'Код', true)}
            {tab('output', 'Вывод', true)}
          </div>
          <div className={`${view === 'output' ? 'hidden' : 'block'} min-h-0 flex-1`}>
            <CodeEditor
              language={language}
              value={code}
              onChange={setCode}
              defaultCode={problem.defaultCode[language]}
            />
          </div>
          <div className={`${view === 'output' ? 'block' : 'hidden'} min-h-0 flex-1`}>
            <Terminal output={output} />
          </div>
        </div>
      </div>

      {/* Mobile: actions in the thumb zone */}
      <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-line bg-night p-3 lg:hidden">{actions}</div>
    </div>
  );
}

function ProblemPageSkeleton() {
  return (
    <div className="flex h-[calc(100svh-6.5rem)] flex-col md:h-[calc(100svh-4rem)]">
      <div className="flex h-14 items-center gap-4 border-b border-line px-4 md:px-6">
        <span className="label text-mist">Загружаю задачу…</span>
      </div>
      <div className="flex flex-1">
        <div className="w-full bg-surface lg:w-1/2" />
        <div className="hidden flex-1 bg-night lg:block" />
      </div>
    </div>
  );
}

export default function ProblemPage() {
  return (
    <Suspense fallback={<ProblemPageSkeleton />}>
      <ProblemPageContent />
    </Suspense>
  );
}