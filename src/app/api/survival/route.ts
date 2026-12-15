import { NextResponse } from 'next/server'
import { evaluateStartupSurvival } from '@/utils/satireEngine'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { pitch?: string }
    const pitch = typeof body.pitch === 'string' ? body.pitch.trim() : ''

    if (!pitch) {
      return NextResponse.json(
        { error: 'Please provide a startup pitch.' },
        { status: 400 }
      )
    }

    const verdict = evaluateStartupSurvival(pitch)
    return NextResponse.json(verdict)
  } catch {
    return NextResponse.json(
      { error: 'Invalid request payload.' },
      { status: 400 }
    )
  }
}
