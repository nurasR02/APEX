import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { isSupportedLanguage } from '@/lib/judge0'
import { getIdealSolution } from '@/lib/problemsPrivate'
import { errorResponse } from '@/lib/apiGuard'

/** The worked solution, shown on the success page. Signed in only: it used to ship to every visitor in the page bundle. */
export async function GET(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) return errorResponse(401, 'Please sign in first.')

  const { searchParams } = new URL(request.url)
  const problemId = searchParams.get('problemId')
  const language = searchParams.get('language')
  if (!problemId || !isSupportedLanguage(language)) return errorResponse(400, 'Invalid request.')

  const solution = getIdealSolution(problemId, language)
  if (!solution) return errorResponse(404, 'Problem not found.')
  return NextResponse.json({ solution })
}
