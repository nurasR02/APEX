import { NextRequest, NextResponse } from 'next/server'
import { Judge0Service, CodeRunnerUnavailableError, isSupportedLanguage } from '@/lib/judge0'
import { rateLimit, readJson, errorResponse, MAX_CODE_LENGTH, MAX_STDIN_LENGTH } from '@/lib/apiGuard'

export const maxDuration = 30

export async function POST(request: NextRequest) {
  const limited = await rateLimit(request, 'run')
  if (limited) return limited

  const body = await readJson<{ source_code?: unknown; language_id?: unknown; stdin?: unknown }>(request)
  if (!body) return errorResponse(400, 'Invalid request.')
  const { source_code, language_id, stdin } = body
  if (typeof source_code !== 'string' || !source_code.trim()) return errorResponse(400, 'Please write some code first.')
  if (source_code.length > MAX_CODE_LENGTH) return errorResponse(413, `Code is too long (max ${MAX_CODE_LENGTH} characters).`)
  if (!isSupportedLanguage(language_id)) return errorResponse(400, 'This language is not supported.')
  if (stdin !== undefined && (typeof stdin !== 'string' || stdin.length > MAX_STDIN_LENGTH)) {
    return errorResponse(400, 'Input is invalid or too long.')
  }

  try {
    const result = await Judge0Service.executeCode(source_code, language_id, stdin as string | undefined)
    return NextResponse.json({
      // 3 = Accepted (ran without errors); 11 = Runtime/compile error.
      status: result.error ? { id: 11, description: 'Error' } : { id: 3, description: 'Accepted' },
      stdout: result.output,
      stderr: result.error,
      time: result.executionTime,
      memory: result.memory,
    })
  } catch (error) {
    if (error instanceof CodeRunnerUnavailableError) return errorResponse(503, error.message)
    console.error('submit error:', error)
    return errorResponse(500, 'Something went wrong while running your code. Please try again.')
  }
}
