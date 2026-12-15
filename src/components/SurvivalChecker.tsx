'use client'

import { AlertTriangle, ShieldCheck, Skull, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { SurvivalVerdict } from '@/types'
import { evaluateStartupSurvival } from '@/utils/satireEngine'

const QUICK_PITCHES = [
  'AI phone widgets for iOS',
  'Autonomous cloud browser agent',
  'Chat with your PDFs for lawyers',
  'Robotics for commercial plumbing',
]

export function SurvivalChecker() {
  const [pitch, setPitch] = useState('')
  const [verdict, setVerdict] = useState<SurvivalVerdict | null>(null)
  const [loading, setLoading] = useState(false)

  const runCheck = async (inputPitch: string) => {
    const trimmed = inputPitch.trim()
    if (!trimmed) return
    setPitch(trimmed)
    setLoading(true)
    try {
      const res = await fetch('/api/survival', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pitch: trimmed }),
      })
      if (res.ok) {
        const data = (await res.json()) as SurvivalVerdict
        setVerdict(data)
        return
      }
      setVerdict(evaluateStartupSurvival(trimmed))
    } catch {
      setVerdict(evaluateStartupSurvival(trimmed))
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void runCheck(pitch)
  }

  return (
    <section className="bg-[#141311] text-[#F5F1E8] border-2 border-[#141311] p-5 editorial-shadow-red">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F5F1E8]/15">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#E03131]" />
          <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#FFFDF8]">
            Am I Next? Checker
          </h3>
        </div>
        <span className="font-mono text-[10px] uppercase text-[#E03131] font-bold">
          LIVE RISK
        </span>
      </div>

      <p className="text-xs text-[#D6CFC1] leading-relaxed mb-3">
        Paste your startup&apos;s one-line pitch to estimate how many days until a Big AI keynote turns it into a free checkbox.
      </p>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <textarea
          value={pitch}
          onChange={(e) => setPitch(e.target.value)}
          rows={2}
          placeholder="e.g., AI agent that organizes your Gmail and books meetings..."
          className="w-full bg-[#22201C] border border-[#58544B] focus:border-[#E03131] focus:outline-none px-3 py-2 text-xs text-[#FFFDF8] placeholder:text-[#8E877A] resize-none"
        />

        <div className="flex flex-wrap gap-1.5">
          {QUICK_PITCHES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => runCheck(sample)}
              className="px-2 py-0.5 bg-[#22201C] hover:bg-[#322F2A] border border-[#58544B]/60 font-mono text-[10px] text-[#D6CFC1] cursor-pointer transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-[#C92A2A] hover:bg-[#E03131] disabled:opacity-70 text-[#FFFDF8] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{loading ? 'Consulting Coroner...' : 'Calculate Survival Odds'}</span>
        </button>
      </form>

      {verdict && (
        <div className="mt-4 pt-4 border-t border-[#F5F1E8]/20 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rubber-stamp px-2 py-0.5 text-[10px] ${
                verdict.label === 'SURPRISINGLY ALIVE'
                  ? 'text-[#6EE7B7] border-[#6EE7B7]'
                  : 'text-[#FCA5A5] border-[#E03131]'
              }`}
            >
              {verdict.label}
            </span>
            <span className="font-mono text-xs font-bold tabular-nums">
              {verdict.score}% survival
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
            <div className="p-2 bg-[#22201C] border border-[#58544B]/50">
              <div className="text-[10px] text-[#9E9689] uppercase">Likely Killer</div>
              <div className="font-bold text-[#FFFDF8] mt-0.5">{verdict.likelyKiller}</div>
            </div>
            <div className="p-2 bg-[#22201C] border border-[#58544B]/50">
              <div className="text-[10px] text-[#9E9689] uppercase">Runway Left</div>
              <div className="font-bold text-[#FCA5A5] mt-0.5">
                {verdict.daysUntilSherlocked === 0
                  ? '0 days (RIP)'
                  : `${verdict.daysUntilSherlocked} days`}
              </div>
            </div>
          </div>

          <div className="text-xs text-[#EBE5D8] leading-relaxed flex items-start gap-2">
            {verdict.label === 'SURPRISINGLY ALIVE' ? (
              <ShieldCheck className="w-4 h-4 text-[#6EE7B7] shrink-0 mt-0.5" />
            ) : (
              <Skull className="w-4 h-4 text-[#E03131] shrink-0 mt-0.5" />
            )}
            <p>{verdict.diagnosis}</p>
          </div>

          <div className="p-2.5 bg-[#22201C] border-l-2 border-[#E03131] text-xs text-[#D6CFC1]">
            <span className="font-mono text-[10px] uppercase text-[#E03131] font-bold block mb-0.5">
              Recommended Emergency Pivot
            </span>
            {verdict.recommendedPivot}
          </div>
        </div>
      )}
    </section>
  )
}
