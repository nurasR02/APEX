import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { ConvexHttpClient } from 'convex/browser'
import { Judge0Service, CodeRunnerUnavailableError, isSupportedLanguage } from '@/lib/judge0'
import { getTestCases } from '@/lib/problemsPrivate'
import { api } from '@/convex/_generated/api'
import type { Id } from '@/convex/_generated/dataModel'
import { rateLimit, readJson, errorResponse, MAX_CODE_LENGTH } from '@/lib/apiGuard'

export const maxDuration = 60

/**
 * Judge a solution and record the result.
 *
 * This route is the only place that decides whether an answer is correct. The
 * browser used to send its own test cases and then tell the database
 * `isCorrect: true`, so a solved problem needed no code at all.
 */
export async function POST(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) return errorResponse(401, 'Please sign in first.')

  const limited = await rateLimit(request, 'test')
  if (limited) return limited

  const body = await readJson<{
    problemId?: unknown
    code?: unknown
    language?: unknown
    timeTaken?: unknown
    hintsUsed?: unknown
    matchId?: unknown
  }>(request)
  if (!body) return errorResponse(400, 'Invalid request.')
  const { problemId, code, language } = body
  if (typeof code !== 'string' || !code.trim()) return errorResponse(400, 'Please write some code first.')
  if (code.length > MAX_CODE_LENGTH) return errorResponse(413, `Code is too long (max ${MAX_CODE_LENGTH} characters).`)
  if (!isSupportedLanguage(language)) return errorResponse(400, 'This language is not supported.')
  if (typeof problemId !== 'string') return errorResponse(400, 'Invalid request.')

  const testCases = getTestCases(problemId)
  if (!testCases) return errorResponse(400, 'Problem not found.')

  const timeTaken = typeof body.timeTaken === 'number' && body.timeTaken >= 0 ? Math.round(body.timeTaken) : 0
  const hintsUsed = typeof body.hintsUsed === 'number' && body.hintsUsed >= 0 ? Math.round(body.hintsUsed) : 0

  let results
  try {
    results = await Judge0Service.testCode(code, language, testCases)
  } catch (error) {
    if (error instanceof CodeRunnerUnavailableError) return errorResponse(503, error.message)
    console.error('test error:', error)
    return errorResponse(500, 'Something went wrong while testing your code. Please try again.')
  }

  const isCorrect = results.passed === results.total
  await record(userId, { problemId, isCorrect, timeTaken, hintsUsed, code, language, results, matchId: body.matchId })

  return NextResponse.json(results)
}

type RecordInput = {
  problemId: string
  isCorrect: boolean
  timeTaken: number
  hintsUsed: number
  code: string
  language: string
  results: Awaited<ReturnType<typeof Judge0Service.testCode>>
  matchId: unknown
}

/** Writing the result must never lose the user their test output, so failures here are logged, not thrown. */
async function record(userId: string, input: RecordInput) {
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL
  const secret = process.env.CONVEX_SUBMIT_SECRET
  if (!convexUrl || !secret) {
    console.error('Cannot record submission: NEXT_PUBLIC_CONVEX_URL or CONVEX_SUBMIT_SECRET is not set.')
    return
  }

  const convex = new ConvexHttpClient(convexUrl)
  try {
    await convex.mutation(api.submissions.recordSubmission, {
      secret,
      userId,
      problemId: input.problemId,
      isCorrect: input.isCorrect,
      timeTaken: input.timeTaken,
      hintsUsed: input.hintsUsed,
      code: input.code,
      language: input.language,
      executionTime: input.results.results[0]?.executionTime,
      memory: input.results.results[0]?.memory,
    })
  } catch (error) {
    console.error('Failed to record submission:', error)
  }

  if (input.isCorrect && typeof input.matchId === 'string') {
    try {
      await convex.mutation(api.matches.markMatchWon, {
        secret,
        matchId: input.matchId as Id<'matches'>,
        winnerId: userId,
      })
    } catch (error) {
      console.error('Failed to record match win:', error)
    }
  }
}
