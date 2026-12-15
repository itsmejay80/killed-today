'use client'

import { Check, Copy, Flower2, Skull, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { COMPANY_META } from '@/data/launches'
import type { AiLaunch } from '@/types'

interface AutopsyModalProps {
  launch: AiLaunch | null
  hasPaidRespect: boolean
  onPayRespect: (id: string) => void
  onClose: () => void
}

function formatMoney(millions: number): string {
  return millions >= 1000 ? `$${(millions / 1000).toFixed(2)}B` : `$${millions}M`
}

export function AutopsyModal({
  launch,
  hasPaidRespect,
  onPayRespect,
  onClose,
}: AutopsyModalProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!launch) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [launch, onClose])

  if (!launch) return null

  const meta = COMPANY_META[launch.company]

  const handleCopy = () => {
    const summary = `† SECTOR AUTOPSY — ${launch.company} ${launch.productName}\nSector: ${launch.sector}\nStartups Killed: ${launch.startupsKilled}\nVC Burned: ${formatMoney(launch.vcBurnedMillions)}\nSurvival Rate: ${launch.survivalRatePct}%\n"${launch.whatFoundersHeard}"`
    navigator.clipboard?.writeText(summary).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141311]/75 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#FFFDF8] border-2 border-[#141311] editorial-shadow-red my-8 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-6 py-4 bg-[#141311] text-[#FFFDF8] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-widest">
            <Skull className="w-4 h-4 text-[#E03131]" />
            <span>Official Sector Autopsy Report</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close autopsy modal"
            className="p-1 text-[#D6CFC1] hover:text-[#FFFDF8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 max-h-[78vh] overflow-y-auto space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className={`px-2 py-0.5 border font-mono text-[11px] font-bold uppercase ${meta.badgeBg} ${meta.badgeText}`}
              >
                {meta.shortTag}
              </span>
              <span className="font-mono text-xs font-bold text-[#141311]">
                {launch.productName}
              </span>
              <span className="text-[#9E9689]">•</span>
              <span className="font-mono text-xs text-[#58544B]">{launch.sector}</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl leading-[1.05] text-[#141311]">
              {launch.headline}
            </h2>
          </div>

          {/* 4-Up Autopsy Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#141311] bg-[#F5F1E8]">
            <div className="p-3.5 border-b sm:border-b-0 border-r border-[#141311]">
              <div className="font-mono text-[10px] uppercase text-[#58544B]">Killed</div>
              <div className="font-serif text-3xl text-[#C92A2A] tabular-nums">
                {launch.startupsKilled}
              </div>
            </div>
            <div className="p-3.5 border-b sm:border-b-0 sm:border-r border-[#141311]">
              <div className="font-mono text-[10px] uppercase text-[#58544B]">VC Burned</div>
              <div className="font-serif text-3xl text-[#141311] tabular-nums">
                {formatMoney(launch.vcBurnedMillions)}
              </div>
            </div>
            <div className="p-3.5 border-r border-[#141311]">
              <div className="font-mono text-[10px] uppercase text-[#58544B]">Survival</div>
              <div className="font-serif text-3xl text-[#C92A2A] tabular-nums">
                {launch.survivalRatePct}%
              </div>
            </div>
            <div className="p-3.5">
              <div className="font-mono text-[10px] uppercase text-[#58544B]">Panic Pivots</div>
              <div className="font-serif text-3xl text-[#141311] tabular-nums">
                {launch.panicPivots}
              </div>
            </div>
          </div>

          {/* Pitch vs Translation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 bg-[#F5F1E8] border border-[#D6CFC1]">
              <div className="font-mono text-[10px] uppercase tracking-widest font-bold text-[#58544B] mb-1">
                Official Keynote Statement
              </div>
              <p className="text-sm text-[#141311]">&ldquo;{launch.officialPitch}&rdquo;</p>
            </div>
            <div className="p-4 bg-[#C92A2A]/[0.06] border border-[#C92A2A]/35">
              <div className="font-mono text-[10px] uppercase tracking-widest font-bold text-[#C92A2A] mb-1">
                Coroner&apos;s Translation
              </div>
              <p className="text-sm text-[#141311] font-medium">
                &ldquo;{launch.whatFoundersHeard}&rdquo;
              </p>
            </div>
          </div>

          {/* Full Casualty Roster */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#141311] mb-3 pb-2 border-b border-[#D6CFC1]">
              Confirmed Casualties &amp; Panic Statements ({launch.casualties.length} Featured)
            </h3>
            <div className="space-y-3">
              {launch.casualties.map((c) => (
                <div
                  key={c.id}
                  className="p-4 border border-[#141311]/25 bg-[#FAF7F0] space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-base text-[#141311]">{c.name}</span>
                      <span className="font-mono text-[11px] text-[#58544B]">{c.domain}</span>
                      <span className="px-1.5 py-0.5 bg-[#EBE5D8] font-mono text-[10px] font-semibold text-[#141311]">
                        {c.batch} • ${c.raisedMillions}M raised
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-[#58544B]">
                        Time to cope: {c.timeToCope}
                      </span>
                      <span className="rubber-stamp px-2 py-0.5 text-[10px] text-[#C92A2A] border-[#C92A2A]">
                        {c.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#58544B]">
                    <span className="font-semibold text-[#141311]">Former pitch:</span>{' '}
                    {c.originalPitch}
                  </p>
                  <blockquote className="text-sm italic text-[#141311] border-l-2 border-[#C92A2A] pl-3 py-0.5">
                    &ldquo;{c.founderQuote}&rdquo;
                  </blockquote>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F5F1E8] border-t border-[#141311]/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPayRespect(launch.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 border font-mono text-xs font-bold cursor-pointer transition-colors ${
                hasPaidRespect
                  ? 'bg-[#141311] text-[#FFFDF8] border-[#141311]'
                  : 'bg-[#FFFDF8] text-[#141311] border-[#141311] hover:bg-[#EBE5D8]'
              }`}
            >
              <Flower2 className="w-4 h-4 text-[#E03131]" />
              <span>Press F ({launch.respectsCount.toLocaleString()})</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#141311] bg-[#FFFDF8] hover:bg-[#EBE5D8] font-mono text-xs font-bold text-[#141311] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#2B6B46]" />
                  <span>Obituary Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Autopsy</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#141311] text-[#FFFDF8] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#C92A2A] transition-colors cursor-pointer"
          >
            Close File
          </button>
        </div>
      </div>
    </div>
  )
}
