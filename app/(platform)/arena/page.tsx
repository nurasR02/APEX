'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery } from 'convex/react'
import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { useUser } from '@/lib/hooks/useUser'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import { PROBLEMS, TWO_SUM_PROBLEM } from '@/lib/problems'
import { DIFFICULTY_LABEL } from '@/lib/apex/platform'
import Link from 'next/link'
import NightSteps from '@/components/apex/NightSteps'
import SignInGate from '@/components/apex/SignInGate'
import PlatformLoading from '@/components/apex/PlatformLoading'
import TextFx from '@/components/apex/motion/TextFx'

const MATCH_STATUS: Record<string, string> = {
  waiting: 'Ожидание',
  'in-progress': 'Идёт',
  cancelled: 'Отменён',
}

export default function ArenaPage() {
  const { userId, isLoaded } = useUser()
  const router = useRouter()
  const [selectedProblem, setSelectedProblem] = useState<string | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [currentMatchId, setCurrentMatchId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const createMatch = useMutation(api.matches.createMatch)
  const cancelMatch = useMutation(api.matches.cancelMatch)

  // Check if user already has an active match
  const activeMatch = useQuery(
    api.matches.getUserActiveMatch,
    userId ? { userId } : "skip"
  )



  // Subscribe to match updates
  const matchUpdates = useQuery(
    api.matches.subscribeToMatch,
    currentMatchId ? { matchId: currentMatchId as Id<"matches"> } : "skip"
  )

  // Get user's match history
  const userMatches = useQuery(
    api.matches.getUserMatches,
    userId ? { userId } : "skip"
  )

  // Check for existing active match on component mount
  useEffect(() => {
    if (activeMatch && !isSearching) {
      setIsSearching(true)
      setCurrentMatchId(activeMatch._id)
      setSelectedProblem(activeMatch.problemId)
    }
  }, [activeMatch, isSearching])

  const handlePlay1v1 = async (problemId: string) => {
    if (!userId) return

    // Clear any previous errors
    setError(null)

    // Check if user already has an active match
    if (activeMatch) {
      setError("Вы уже ищете соперника. Сначала отмените текущий поиск.")
      return
    }

    setIsSearching(true)
    setSelectedProblem(problemId)

    try {
      // Try to create or join a match
      const matchId = await createMatch({
        userId,
        problemId,
      })

      setCurrentMatchId(matchId)
      
      // If we created a match, we're waiting for an opponent
      // If we joined a match, we go directly to the game
      // We'll handle the redirect in the useEffect when matchUpdates changes
    } catch (error: unknown) {
      console.error('Error creating/joining match:', error)
      setError((error as Error).message || 'Не получилось начать матч. Попробуйте ещё раз.')
      setIsSearching(false)
      setSelectedProblem(null)
    }
  }

  const handleCancelSearch = async () => {
    if (!userId) return

    try {
      await cancelMatch({ userId })
      setIsSearching(false)
      setSelectedProblem(null)
      setCurrentMatchId(null)
      setError(null)
    } catch (error: unknown) {
      console.error('Error canceling match:', error)
      setError('Не получилось отменить поиск. Попробуйте ещё раз.')
    }
  }

  // Listen for match updates
  useEffect(() => {
    if (matchUpdates && matchUpdates.status === "in-progress" && currentMatchId) {
      setIsSearching(false)
      setSelectedProblem(null)
      setError(null)
      router.push(`/arena/match/${currentMatchId}`)
    }
  }, [matchUpdates, currentMatchId, router])

  if (!isLoaded) return <PlatformLoading text="Загружаю арену…" />
  if (!userId) return <SignInGate title="Войдите, чтобы играть на арене" />

  const wins = userMatches?.filter(m => m.winnerId === userId).length || 0
  const stats = [
    { k: 'Матчей', v: userMatches?.length || 0 },
    { k: 'Побед', v: wins },
    { k: 'Сдался', v: userMatches?.filter(m => m.status === 'forfeited' && m.winnerId !== userId).length || 0 },
    { k: 'Процент побед', v: `${userMatches && userMatches.length > 0 ? Math.round((wins / userMatches.length) * 100) : 0}%` },
  ]

  return (
    <div className="container-apex pb-24 pt-12 md:pt-16">
      {/* Header */}
      <p className="label text-mist">Арена · 1 на 1</p>
      <h1 className="h-display mt-4 text-[40px] md:text-[64px]">
        <TextFx variant="glitch" text="Кто" />{' '}
        <TextFx variant="glitch" delay={250} className="accent-word" text="быстрее" />
      </h1>
      <p className="mt-4 max-w-xl text-[17px] leading-[26px] text-mist">
        Выберите задачу — подберём соперника. Побеждает тот, кто первым пройдёт все тесты.
      </p>

      {/* Error */}
      {error && (
        <div role="alert" className="mt-8 flex items-start gap-4 border border-line border-l-2 border-l-scarlet bg-surface p-4">
          <span className="text-[15px] text-paper">{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Закрыть"
            className="ml-auto text-[20px] leading-none text-mist hover:text-paper"
          >
            ×
          </button>
        </div>
      )}

      {/* Searching */}
      {isSearching && (
        <div className="fixed inset-0 z-50 flex items-center overflow-hidden bg-night" role="dialog" aria-modal="true" aria-label="Поиск соперника">
          <NightSteps cx={70} cy={40} count={22} />
          <div className="container-apex relative">
            <p className="label text-mist">
              Ищу соперника
              <span className="cursor-blink ml-2 inline-block h-[2px] w-[0.8em] bg-signal align-baseline" />
            </p>
            <h2 className="h-display mt-4 text-[40px] md:text-[64px]">
              {PROBLEMS.find(p => p.id === selectedProblem)?.name ?? (selectedProblem === TWO_SUM_PROBLEM.id ? TWO_SUM_PROBLEM.name : 'Задача')}
            </h2>
            <p className="mt-4 max-w-md text-mist">Как только второй игрок выберет эту задачу, матч начнётся сам.</p>
            <Button variant="outline" onClick={handleCancelSearch} className="mt-8">
              Отменить поиск
            </Button>
          </div>
        </div>
      )}

      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        {/* Available problems */}
        <section className="lg:col-span-8">
          <h2 className="h-section text-[26px] md:text-[32px]">Задачи для матча</h2>
          <ul className="mt-6 border-t border-line">
            {[...PROBLEMS, TWO_SUM_PROBLEM].map((problem, i) => (
              <li
                key={problem.id}
                className="grid grid-cols-[40px_1fr] items-center gap-x-4 gap-y-3 border-b border-line py-5 sm:grid-cols-[48px_1fr_auto_auto]"
              >
                <span className="label text-mist">{String(i + 1).padStart(2, '0')}</span>
                <span className="min-w-0">
                  <span className="h-section block text-[19px]">{problem.name}</span>
                  <span className="mt-1 block truncate text-[15px] text-mist">{problem.description}</span>
                </span>
                <Badge variant="secondary" className="col-start-2 sm:col-start-auto">
                  {DIFFICULTY_LABEL[problem.difficulty] ?? problem.difficulty}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  className="col-start-2 sm:col-start-auto"
                  onClick={() => handlePlay1v1(problem.id)}
                  disabled={isSearching || !!activeMatch}
                >
                  {activeMatch ? 'Уже ищу' : 'Играть'}
                </Button>
              </li>
            ))}
          </ul>
        </section>

        {/* Stats & history */}
        <aside className="space-y-12 lg:col-span-4">
          <section>
            <h2 className="h-section text-[22px]">Ваша арена</h2>
            <dl className="mt-4 border-t border-line">
              {stats.map((r) => (
                <div key={r.k} className="flex items-baseline justify-between border-b border-line py-3">
                  <dt className="text-[15px] text-mist">{r.k}</dt>
                  <dd className="text-[15px] font-semibold">{r.v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h2 className="h-section text-[22px]">Последние матчи</h2>
            {userMatches && userMatches.length > 0 ? (
              <ul className="mt-4 border-t border-line">
                {userMatches.slice(0, 5).map((match) => (
                  <li key={match._id} className="flex items-center justify-between gap-3 border-b border-line py-3">
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-semibold">
                        {PROBLEMS.find(p => p.id === match.problemId)?.name || match.problemId}
                      </span>
                      <span className="label mt-1 block text-mist">
                        {new Date(match.createdAt).toLocaleDateString('ru-RU')}
                      </span>
                    </span>
                    <Badge
                      variant={
                        match.winnerId === userId ? 'secondary' :
                        match.status === 'forfeited' ? 'destructive' : 'outline'
                      }
                    >
                      {match.winnerId === userId ? 'Победа' :
                       match.status === 'completed' ? 'Поражение' :
                       match.status === 'forfeited' ? 'Сдача' : (MATCH_STATUS[match.status] ?? match.status)}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-mist">Матчей пока нет. Выберите задачу — и начнём.</p>
            )}
          </section>

          <section>
            <h2 className="h-section text-[22px]">Как играть</h2>
            <ol className="mt-4 space-y-3">
              {['Выберите задачу — начнётся поиск.', 'Дождитесь соперника.', 'Первое верное решение побеждает.'].map((t) => (
                <li key={t} className="flex gap-3 text-[15px] text-mist">
                  <span aria-hidden className="pt-[3px] text-[10px] text-paper">▲</span>
                  {t}
                </li>
              ))}
            </ol>
            <Link href="/leaderboard" className="label mt-6 inline-block text-paper/80 hover:text-paper">
              Табло арены →
            </Link>
          </section>
        </aside>
      </div>
    </div>
  )
}
