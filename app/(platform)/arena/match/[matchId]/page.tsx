'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useMutation, useQuery } from 'convex/react'
import { api } from '@/convex/_generated/api'
import { useUser } from '@/lib/hooks/useUser'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getProblemById } from '@/lib/problems'
import CodeEditor from '@/components/CodeEditor'
import { SupportedLanguage } from '@/lib/judge0'
import { DIFFICULTY_LABEL } from '@/lib/apex/platform'
import Link from 'next/link'
import NightSteps from '@/components/apex/NightSteps'
import { Cursor } from '@/components/apex/Logo'
import PlatformLoading from '@/components/apex/PlatformLoading'
import TextFx from '@/components/apex/motion/TextFx'

const clock = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toString().padStart(2, '0')}`

interface Player {
  id: string
  name: string
  hasSubmitted: boolean
  submissionTime?: number
}

export default function MatchPage() {
  const params = useParams()
  const router = useRouter()
  const { userId, isLoaded } = useUser()
  const matchId = params.matchId as string

  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>('python')
  const [code, setCode] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionResult, setSubmissionResult] = useState<any>(null)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [isPageVisible, setIsPageVisible] = useState(true)

  // Get match data with real-time subscription
  const match = useQuery(api.matches.subscribeToMatch, { matchId: matchId as any })
  
  // Get user data for both players
  const player1 = useQuery(api.users.getUserById, 
    match?.userId1 ? { userId: match.userId1 } : "skip"
  )
  const player2 = useQuery(api.users.getUserById, 
    match?.userId2 ? { userId: match.userId2 } : "skip"
  )

  // Mutations
  const markMatchWon = useMutation(api.matches.markMatchWon)
  const forfeitMatch = useMutation(api.matches.forfeitMatch)
  const cancelMatch = useMutation(api.matches.cancelMatch)

  // Get problem data
  const problem = match?.problemId ? getProblemById(match.problemId) : null

  // Determine current player info
  const isPlayer1 = match?.userId1 === userId
  const isPlayer2 = match?.userId2 === userId
  const isInMatch = isPlayer1 || isPlayer2
  const opponent = isPlayer1 ? player2 : player1

  // Anti-cheat: Page Visibility API
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden && match?.status === 'in-progress' && isInMatch) {
      setIsPageVisible(false)
      // Forfeit the match if user switches tabs or minimizes
      forfeitMatch({ 
        matchId: matchId as any, 
        userId: userId!,
        reason: "switched_tab"
      })
    } else {
      setIsPageVisible(true)
    }
  }, [match?.status, isInMatch, forfeitMatch, matchId, userId])

  // Anti-cheat: Before unload
  const handleBeforeUnload = useCallback((event: BeforeUnloadEvent) => {
    if (match?.status === 'in-progress' && isInMatch) {
      // Forfeit the match if user leaves the page
      forfeitMatch({ 
        matchId: matchId as any, 
        userId: userId!,
        reason: "left_page"
      })
      event.preventDefault()
      event.returnValue = ''
    }
  }, [match?.status, isInMatch, forfeitMatch, matchId, userId])

  // Set up anti-cheat listeners
  useEffect(() => {
    if (match?.status === 'in-progress' && isInMatch) {
      document.addEventListener('visibilitychange', handleVisibilityChange)
      window.addEventListener('beforeunload', handleBeforeUnload)
      
      return () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange)
        window.removeEventListener('beforeunload', handleBeforeUnload)
      }
    }
  }, [match?.status, isInMatch, handleVisibilityChange, handleBeforeUnload])

  // Timer effect
  useEffect(() => {
    const computeElapsedSeconds = (startAt?: number, endAt?: number) => {
      if (!startAt || !endAt) return 0
      const elapsedMs = endAt - startAt
      // Prevent negative timer values caused by client/server clock skew.
      return Math.max(0, Math.floor(elapsedMs / 1000))
    }

    // While the match is running, tick using current time.
    if (match && match.status === 'in-progress' && match.startedAt) {
      const interval = setInterval(() => {
        setTimeElapsed(computeElapsedSeconds(match.startedAt!, Date.now()))
      }, 1000)
      return () => clearInterval(interval)
    }

    // After the match ends, lock the timer to completedAt (if available).
    if (
      match &&
      match.status !== 'waiting' &&
      match.status !== 'in-progress' &&
      match.startedAt &&
      match.completedAt
    ) {
      setTimeElapsed(computeElapsedSeconds(match.startedAt, match.completedAt))
    }
  }, [match?.status, match?.startedAt, match?.completedAt])

  // Initialize code when problem loads or language changes
  useEffect(() => {
    if (problem) {
      setCode(problem.defaultCode[selectedLanguage])
    }
  }, [problem, selectedLanguage])

  // Handle code submission
  const handleSubmit = async () => {
    if (!problem || !userId || isSubmitting) return

    setIsSubmitting(true)
    try {
      // Submit code to Judge0
      const response = await fetch('/api/judge0/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_code: code,
          language_id: selectedLanguage,
          stdin: problem.testCases[0].input,
        }),
      })

      const result = await response.json().catch(() => ({ error: 'Сервер занят. Попробуйте через минуту.' }))
      if (!response.ok || result.error) {
        setSubmissionResult({ stderr: result.error || 'Не получилось запустить код. Попробуйте ещё раз.' })
        return
      }
      setSubmissionResult(result)

      // Check if solution is correct
      if (result.status?.id === 3 && result.stdout?.trim() === problem.testCases[0].expectedOutput.trim()) {
        // Mark as winner
        await markMatchWon({ matchId: matchId as any, winnerId: userId })
      }
    } catch (error) {
      console.error('Submission error:', error)
      setSubmissionResult({ stderr: 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleLeaveMatch = async () => {
    if (match?.status === 'waiting' && isInMatch) {
      // Cancel the match if still waiting
      try {
        await cancelMatch({ userId: userId! })
        router.push('/arena')
      } catch (error) {
        console.error('Error canceling match:', error)
      }
    } else {
      router.push('/arena')
    }
  }

  if (match === undefined || !isLoaded) return <PlatformLoading text="Загружаю матч…" />

  if (!match || !isInMatch) {
    return (
      <section className="container-apex py-24">
        <p className="label text-mist">Арена</p>
        <h1 className="h-display mt-4 text-[40px] md:text-[56px]">Матч не найден</h1>
        <p className="mt-4 max-w-xl text-mist">Такого матча нет, или вы в нём не участвуете.</p>
        <Button variant="outline" className="mt-8" onClick={() => router.push('/arena')}>
          На арену
        </Button>
      </section>
    )
  }

  const opponentName = opponent?.username || 'соперник'
  const passed =
    submissionResult &&
    submissionResult.status?.id === 3 &&
    submissionResult.stdout?.trim() === problem?.testCases[0].expectedOutput.trim()
  const won = match.winnerId === userId

  return (
    <div className="flex min-h-[calc(100svh-6.5rem)] flex-col md:min-h-[calc(100svh-4rem)] lg:h-[calc(100svh-4rem)]">
      {/* Anti-cheat warning */}
      {!isPageVisible && (
        <div role="alert" className="fixed inset-x-0 top-0 z-[60] bg-scarlet px-4 py-2 text-center text-[14px] font-semibold text-ink">
          Вы переключили вкладку — за это засчитывается поражение.
        </div>
      )}

      {/* Match bar */}
      <div className="flex h-14 shrink-0 items-center gap-4 border-b border-line px-4 md:px-6">
        <button type="button" onClick={handleLeaveMatch} className="label hidden text-mist hover:text-paper md:inline">
          ← Арена
        </button>
        <span className="hidden h-5 w-px bg-line md:block" />
        <p className="truncate text-[15px] font-semibold">{problem?.name}</p>
        <span className="label hidden truncate text-mist sm:inline">Вы против {opponentName}</span>
        <div className="ml-auto flex items-center gap-4">
          <span className="num text-[22px] tabular-nums" aria-label="Время матча">{clock(timeElapsed)}</span>
          <Badge variant="secondary">
            {match.status === 'in-progress' && <span aria-hidden className="h-2 w-2 rounded-full bg-signal" />}
            {match.status === 'in-progress' ? 'Идёт' : match.status === 'waiting' ? 'Ожидание' : 'Завершён'}
          </Badge>
        </div>
      </div>

      {/* Waiting for an opponent */}
      {match.status === 'waiting' && (
        <div className="fixed inset-0 z-50 flex items-center overflow-hidden bg-night" role="dialog" aria-modal="true" aria-label="Ожидание соперника">
          <NightSteps cx={70} cy={40} count={22} />
          <div className="container-apex relative">
            <p className="label text-mist">Арена · {problem?.name}</p>
            <h2 className="h-display mt-4 text-[40px] md:text-[64px]">
              <TextFx variant="glitch" text="Ждём" />{' '}
              <TextFx variant="glitch" delay={250} className="accent-word" text="соперника" />
              <Cursor />
            </h2>
            <p className="mt-4 max-w-md text-mist">Матч начнётся, когда второй игрок выберет эту задачу на арене.</p>
            <Button variant="outline" onClick={handleLeaveMatch} className="mt-8">
              Отменить матч
            </Button>
          </div>
        </div>
      )}

      {/* Result */}
      {(match.status === 'completed' || match.status === 'forfeited') && match.winnerId && (
        <div className="fixed inset-0 z-50 flex items-center overflow-hidden bg-night" role="dialog" aria-modal="true" aria-label="Итог матча">
          <NightSteps cx={won ? 30 : 80} cy={35} count={22} />
          <div className="container-apex relative">
            <p className="label text-mist">Итог · {clock(timeElapsed)}</p>
            <h2 className="h-display mt-4 text-[56px] md:text-[96px]">
              {won ? (
                <>
                  <TextFx variant="shockwave">
                    <span className="accent-word">Победа</span>.
                  </TextFx>
                </>
              ) : (
                'Поражение.'
              )}
            </h2>
            <p className="mt-4 max-w-md text-[17px] text-mist">
              {match.status === 'completed'
                ? won
                  ? 'Вы решили первым.'
                  : 'Соперник решил первым. Следующий матч — ваш.'
                : won
                  ? `Соперник ${match.forfeitReason === 'left_page' ? 'покинул матч' : 'переключил вкладку'}.`
                  : `Вы ${match.forfeitReason === 'left_page' ? 'покинули матч' : 'переключили вкладку'} — это поражение.`}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button onClick={() => router.push('/arena')}>На арену →</Button>
              <Button asChild variant="ghost">
                <Link href="/leaderboard">Табло</Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main */}
      {match.status === 'in-progress' && problem && (
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <div className="overflow-auto border-b border-line p-6 md:p-8 lg:w-1/2 lg:border-b-0 lg:border-r">
            <p className="label text-mist">
              {DIFFICULTY_LABEL[problem.difficulty] ?? problem.difficulty} · {problem.tags.join(' · ')}
            </p>
            <h1 className="h-section mt-3 text-[28px]">{problem.name}</h1>
            <p className="mt-6 max-w-[62ch] text-[16px] leading-[26px]">{problem.description}</p>
            <dl className="mt-8 grid grid-cols-[96px_1fr] gap-y-3 border border-line bg-night-0 p-4 font-mono text-[14px]">
              <dt className="text-mist">Ввод</dt>
              <dd className="break-all">{problem.sampleInput}</dd>
              <dt className="text-mist">Вывод</dt>
              <dd className="break-all">{problem.sampleOutput}</dd>
            </dl>
            <p className="mt-6 text-[15px] text-mist">
              Не переключайте вкладку и не уходите со страницы — это засчитывается как поражение.
            </p>
          </div>

          <div className="flex min-h-[480px] min-w-0 flex-1 flex-col lg:w-1/2">
            <div className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-4 md:px-6">
              <span className="label text-mist">Ваш код</span>
              <div className="ml-auto flex items-center gap-2">
                <Select
                  value={selectedLanguage}
                  onValueChange={(value) => {
                    const newLanguage = value as SupportedLanguage
                    setSelectedLanguage(newLanguage)
                    // Update code immediately when language changes
                    if (problem) {
                      setCode(problem.defaultCode[newLanguage])
                    }
                  }}
                >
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
                <Button size="sm" onClick={handleSubmit} disabled={isSubmitting}>
                  {isSubmitting ? 'Проверяю…' : 'Отправить'}
                </Button>
              </div>
            </div>

            <div className="min-h-[320px] flex-1">
              <CodeEditor
                value={code}
                onChange={setCode}
                language={selectedLanguage}
                defaultCode={problem.defaultCode[selectedLanguage]}
              />
            </div>

            {submissionResult && (
              <div className="max-h-[40%] shrink-0 overflow-auto border-t border-line bg-night-0 p-4 font-mono text-[14px] md:p-6">
                <p className={passed ? 'text-paper' : 'text-scarlet'}>{passed ? '✓ Тест пройден' : '✗ Тест не пройден'}</p>
                <dl className="mt-3 grid grid-cols-[120px_1fr] gap-y-2">
                  <dt className="text-mist">Ожидалось</dt>
                  <dd className="whitespace-pre-wrap break-all">{problem.testCases[0].expectedOutput}</dd>
                  <dt className="text-mist">Ваш вывод</dt>
                  <dd className="whitespace-pre-wrap break-all">{submissionResult.stdout || 'пусто'}</dd>
                  {submissionResult.stderr && (
                    <>
                      <dt className="text-scarlet">Ошибка</dt>
                      <dd className="whitespace-pre-wrap break-all text-scarlet">{submissionResult.stderr}</dd>
                    </>
                  )}
                </dl>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
