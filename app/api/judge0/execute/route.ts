import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { Judge0Service, CodeRunnerUnavailableError, isSupportedLanguage } from '@/lib/judge0'
import { rateLimit, readJson, errorResponse, MAX_CODE_LENGTH, MAX_STDIN_LENGTH } from '@/lib/apiGuard'

export const maxDuration = 30

export async function POST(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) return errorResponse(401, 'Please sign in first.')

  const limited = await rateLimit(request, 'run')
  if (limited) return limited

  const body = await readJson<{ code?: unknown; language?: unknown; stdin?: unknown }>(request)
  if (!body) return errorResponse(400, 'Invalid request.')
  const { code, language, stdin } = body
  if (typeof code !== 'string' || !code.trim()) return errorResponse(400, 'Please write some code first.')
  if (code.length > MAX_CODE_LENGTH) return errorResponse(413, `Code is too long (max ${MAX_CODE_LENGTH} characters).`)
  if (!isSupportedLanguage(language)) return errorResponse(400, 'This language is not supported.')
  if (stdin !== undefined && (typeof stdin !== 'string' || stdin.length > MAX_STDIN_LENGTH)) {
    return errorResponse(400, 'Input is invalid or too long.')
  }

  try {
    const result = await Judge0Service.executeCode(code, language, stdin as string | undefined)
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof CodeRunnerUnavailableError) return errorResponse(503, error.message)
    console.error('execute error:', error)
    return errorResponse(500, 'Something went wrong while running your code. Please try again.')
  }
}
