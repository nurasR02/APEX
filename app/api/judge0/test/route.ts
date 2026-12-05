import { NextRequest, NextResponse } from 'next/server'
import { Judge0Service, CodeRunnerUnavailableError, isSupportedLanguage } from '@/lib/judge0'
import { rateLimit, readJson, errorResponse, MAX_CODE_LENGTH, MAX_STDIN_LENGTH, MAX_TEST_CASES } from '@/lib/apiGuard'

export const maxDuration = 60

type TestCase = { input: string; expectedOutput: string }

function validTestCases(value: unknown): value is TestCase[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= MAX_TEST_CASES &&
    value.every(
      (t) =>
        t && typeof t.input === 'string' && typeof t.expectedOutput === 'string' &&
        t.input.length <= MAX_STDIN_LENGTH,
    )
  )
}

export async function POST(request: NextRequest) {
  const limited = await rateLimit(request, 'test')
  if (limited) return limited

  const body = await readJson<{ code?: unknown; language?: unknown; testCases?: unknown }>(request)
  if (!body) return errorResponse(400, 'Invalid request.')
  const { code, language, testCases } = body
  if (typeof code !== 'string' || !code.trim()) return errorResponse(400, 'Please write some code first.')
  if (code.length > MAX_CODE_LENGTH) return errorResponse(413, `Code is too long (max ${MAX_CODE_LENGTH} characters).`)
  if (!isSupportedLanguage(language)) return errorResponse(400, 'This language is not supported.')
  if (!validTestCases(testCases)) return errorResponse(400, 'Invalid test cases.')

  try {
    return NextResponse.json(await Judge0Service.testCode(code, language, testCases))
  } catch (error) {
    if (error instanceof CodeRunnerUnavailableError) return errorResponse(503, error.message)
    console.error('test error:', error)
    return errorResponse(500, 'Something went wrong while testing your code. Please try again.')
  }
}
