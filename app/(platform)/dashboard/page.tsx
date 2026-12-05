'use client';

import { useState } from 'react';
import { useUser } from '@/lib/hooks/useUser';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getAllProblems, getProblemById } from '@/lib/problems';
import ProfileView, { type ProfileData } from '@/components/apex/profile/ProfileView';
import { LANGUAGE_LABEL } from '@/lib/apex/platform';
import SignInGate from '@/components/apex/SignInGate';
import PlatformLoading from '@/components/apex/PlatformLoading';

function Bullets({ title, items }: { title: string; items?: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <p className="label text-mist">{title}</p>
      <ul className="mt-3 space-y-2">
        {items.map((t, i) => (
          <li key={i} className="flex gap-3 text-[15px] leading-[22px] text-paper/90">
            <span aria-hidden className="pt-[2px] text-[10px] text-mist">▲</span>
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}



type ProgressCoachResponse = {
  enabled: boolean
  progressScore?: number
  streakCoaching?: {
    correlationHighlights?: string[]
    habitFixes?: string[]
  }
  efficiencyAnalysis?: {
    trend?: string
    targetedPractice?: string[]
  }
  languageStrategy?: {
    recommendedLanguageFocus?: string
    why?: string
    plan?: string[]
  }
  nextActions?: string[]
  error?: string
}

export default function DashboardPage() {
  const { userId, isLoaded } = useUser();
  
  const userStats = useQuery(api.users.getUserStats, userId ? { userId } : "skip");
  const submissionStats = useQuery(api.submissions.getUserSubmissionStats, userId ? { userId } : "skip");
  const recentSubmissions = useQuery(api.submissions.getUserSubmissions, userId ? { userId } : "skip");
  const arenaStats = useQuery(api.matches.getUserArenaStats, userId ? { userId } : "skip");

  const [rangeDays, setRangeDays] = useState<7 | 30 | 90>(30)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiResult, setAiResult] = useState<ProgressCoachResponse | null>(null)

  if (!isLoaded) return <PlatformLoading text="Загружаю профиль…" />;
  if (!userId) return <SignInGate title="Войдите, чтобы открыть профиль" />;

  const analyzeProgress = async () => {
    if (!userId) return

    setAiLoading(true)
    setAiResult(null)
    try {
      const res = await fetch('/api/ai/progress-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, rangeDays }),
      })

      const data = (await res.json().catch(() => ({ enabled: true, error: 'Сервер занят. Попробуйте через минуту.' }))) as ProgressCoachResponse
      setAiResult(data)
    } catch (e) {
      setAiResult({
        enabled: true,
        error: 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.',
      })
    } finally {
      setAiLoading(false)
    }
  }

  const profile: ProfileData = {
    username: userStats?.username,
    joinedAt: userStats?.joinedAt,
    totalSolved: userStats?.totalSolved || 0,
    currentStreak: userStats?.currentStreak || 0,
    successRate: submissionStats?.successRate || 0,
    bestTime: userStats?.bestTime || undefined,
    totalSubmissions: submissionStats?.totalSubmissions || 0,
    correctSubmissions: submissionStats?.correctSubmissions || 0,
    averageTime: submissionStats?.averageTime || 0,
    arena: {
      totalMatches: arenaStats?.totalMatches || 0,
      wins: arenaStats?.wins || 0,
      winRate: arenaStats?.winRate || 0,
      forfeits: arenaStats?.forfeits || 0,
    },
    solves: (recentSubmissions || [])
      .filter((s) => s.isCorrect)
      .map((s) => ({ problemId: s.problemId, submittedAt: s.submittedAt })),
    totalProblems: getAllProblems().length,
  };

  return (
    <ProfileView data={profile}>
      {/* AI Coach */}
      <section data-reveal className="mt-20 border border-line bg-surface p-6 md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label text-mist">AI-тренер</p>
            <h2 className="h-section mt-3 text-[26px] md:text-[32px]">Разбор прогресса</h2>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select value={String(rangeDays)} onValueChange={(value) => setRangeDays(Number(value) as 7 | 30 | 90)}>
              <SelectTrigger className="!h-12 w-full sm:w-44" aria-label="Период">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">За 7 дней</SelectItem>
                <SelectItem value="30">За 30 дней</SelectItem>
                <SelectItem value="90">За 90 дней</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => void analyzeProgress()} disabled={aiLoading}>
              {aiLoading ? 'Разбираю…' : 'Разобрать'}
            </Button>
          </div>
        </div>

        <div className="mt-8">
          {!aiResult ? (
            <p className="max-w-2xl text-mist">
              AI посмотрит серию, скорость и языки за выбранный период и предложит три следующих шага.
            </p>
          ) : !aiResult.enabled ? (
            <p className="text-mist">AI-разбор сейчас выключен.</p>
          ) : aiResult.error ? (
            <p className="text-scarlet">Не получилось: {aiResult.error}</p>
          ) : (
            <div className="grid gap-8 md:grid-cols-2">
              {typeof aiResult.progressScore === 'number' && (
                <div className="md:col-span-2">
                  <span className="num text-[64px]">{aiResult.progressScore}</span>
                  <span className="num text-[28px] text-mist">/100</span>
                  <p className="label mt-2 text-mist">Оценка прогресса</p>
                </div>
              )}
              <Bullets title="Что менялось, когда серия прерывалась" items={aiResult.streakCoaching?.correlationHighlights} />
              <Bullets title="Привычки" items={aiResult.streakCoaching?.habitFixes} />
              {aiResult.efficiencyAnalysis && (
                <div>
                  <p className="label text-mist">Скорость</p>
                  <p className="mt-3 text-[15px] text-paper/90">Тренд: {aiResult.efficiencyAnalysis.trend || '—'}</p>
                  <div className="mt-3">
                    <Bullets title="Что потренировать" items={aiResult.efficiencyAnalysis.targetedPractice} />
                  </div>
                </div>
              )}
              {aiResult.languageStrategy && (
                <div>
                  <p className="label text-mist">Язык</p>
                  {aiResult.languageStrategy.recommendedLanguageFocus && (
                    <p className="mt-3 text-[15px] text-paper/90">
                      Фокус: {aiResult.languageStrategy.recommendedLanguageFocus}
                    </p>
                  )}
                  {aiResult.languageStrategy.why && (
                    <p className="mt-2 text-[15px] text-mist">{aiResult.languageStrategy.why}</p>
                  )}
                  <div className="mt-3">
                    <Bullets title="План" items={aiResult.languageStrategy.plan} />
                  </div>
                </div>
              )}
              {aiResult.nextActions && aiResult.nextActions.length === 3 && (
                <div className="md:col-span-2">
                  <Bullets title="Следующие 3 шага" items={aiResult.nextActions} />
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Recent Submissions */}
      <section data-reveal className="mt-20">
        <h2 className="h-section text-[26px] md:text-[32px]">Последние отправки</h2>
        {recentSubmissions && recentSubmissions.length > 0 ? (
          <ul className="mt-6 border-t border-line">
            {recentSubmissions.slice(0, 5).map((submission) => (
              <li
                key={submission._id}
                className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 border-b border-line py-4 md:grid-cols-[120px_1fr_140px_100px_120px]"
              >
                <Badge variant={submission.isCorrect ? 'secondary' : 'destructive'}>
                  {submission.isCorrect ? 'Верно' : 'Ошибка'}
                </Badge>
                <span className="truncate text-[16px] font-semibold">
                  {getProblemById(submission.problemId)?.name ?? submission.problemId}
                </span>
                <span className="label col-start-2 text-mist md:col-start-auto">
                  {(submission.language && LANGUAGE_LABEL[submission.language]) || submission.language}
                </span>
                <span className="label col-start-2 text-mist md:col-start-auto">{submission.timeTaken} с</span>
                <span className="label col-start-2 text-mist md:col-start-auto md:text-right">
                  {new Date(submission.submittedAt).toLocaleDateString('ru-RU')}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-mist">Отправок пока нет. Решите первую задачу — она появится здесь.</p>
        )}
      </section>

    </ProfileView>
  );
}
