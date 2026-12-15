'use client'

import { ArrowUpRight, Check, Copy, ExternalLink, Flower2, Skull } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { COMPANY_META } from '@/data/launches'
import type { AiLaunch, CasualtyStatus } from '@/types'

interface LaunchCardProps {
  launch: AiLaunch
  hasPaidRespect: boolean
  onPayRespect: (id: string) => void
  onOpenAutopsy: (launch: AiLaunch) => void
}

function statusPillClasses(status: CasualtyStatus): string {
  switch (status) {
    case 'VAPORIZED':
      return 'bg-[#C92A2A] text-[#FFFDF8] border-[#C92A2A]'
    case 'COPING ON X':
      return 'bg-[#FEF3C7] text-[#92400E] border-[#D97706]'
    case 'PIVOTING TO B2B':
      return 'bg-[#E0F2FE] text-[#075985] border-[#0284C7]'
    case 'OPEN-SOURCING':
      return 'bg-[#F3F4F6] text-[#374151] border-[#6B7280]'
    case 'ACQUI-HIRED ($0)':
      return 'bg-[#141311] text-[#FFFDF8] border-[#141311]'
  }
}

function defconClasses(level: AiLaunch['defconLevel']): string {
  switch (level) {
    case 'EXTINCTION':
      return 'text-[#C92A2A] border-[#C92A2A] bg-[#C92A2A]/8'
    case 'CRITICAL':
      return 'text-[#B45309] border-[#B45309] bg-[#B45309]/8'
    case 'SEVERE':
      return 'text-[#7C2D12] border-[#7C2D12] bg-[#7C2D12]/8'
    case 'ELEVATED':
      return 'text-[#141311] border-[#141311] bg-[#141311]/5'
  }
}

function formatMoney(millions: number): string {
  return millions >= 1000 ? `$${(millions / 1000).toFixed(2)}B` : `$${millions}M`
}

export function LaunchCard({
  launch,
  hasPaidRespect,
  onPayRespect,
  onOpenAutopsy,
}: LaunchCardProps) {
  const [copied, setCopied] = useState(false)
  const meta = COMPANY_META[launch.company]

  const handleCopy = () => {
    const summary = `† KILLED TODAY: ${launch.company} launched "${launch.productName}" (${launch.sector}) → ${launch.startupsKilled} startups vaporized & ${formatMoney(launch.vcBurnedMillions)} in VC funding incinerated. Survival rate: ${launch.survivalRatePct}%.`
    navigator.clipboard?.writeText(summary).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <article className="bg-[#FFFDF8] border-2 border-[#141311] editorial-shadow transition-transform duration-150 hover:-translate-y-0.5">
      {/* Top Meta Strip */}
      <div className="px-5 py-3 border-b border-[#D6CFC1] bg-[#F5F1E8]/70 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-2 py-0.5 border font-mono text-[11px] font-bold uppercase tracking-wider ${meta.badgeBg} ${meta.badgeText}`}
          >
            {meta.shortTag}
          </span>
          <span className="font-mono text-xs font-bold text-[#141311]">
            {launch.productName}
          </span>
          <span className="text-[#9E9689]">/</span>
          <span className="font-mono text-[11px] uppercase tracking-wide text-[#58544B]">
            {launch.sector}
          </span>
          {launch.userSubmitted && (
            <span className="px-1.5 py-0.5 bg-[#141311] text-[#FFFDF8] font-mono text-[10px] uppercase tracking-wider">
              SIMULATED
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] text-[#58544B]">{launch.timestampLabel}</span>
          <span
            className={`rubber-stamp px-2 py-0.5 text-[10px] ${defconClasses(launch.defconLevel)}`}
          >
            {launch.defconLevel}
          </span>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
          {/* Left: Headline & Pitch Translation */}
          <div className="flex-1 min-w-0">
            <h2
              onClick={() => onOpenAutopsy(launch)}
              className="font-serif text-3xl sm:text-[34px] leading-[1.06] text-[#141311] hover:text-[#C92A2A] transition-colors cursor-pointer"
            >
              {launch.headline}
            </h2>

            {/* Keynote vs Reality */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 bg-[#F5F1E8] border border-[#D6CFC1]">
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#58544B] mb-1">
                  The Keynote Pitch
                </div>
                <p className="text-sm text-[#141311] leading-relaxed">
                  &ldquo;{launch.officialPitch}&rdquo;
                </p>
              </div>
              <div className="p-3.5 bg-[#C92A2A]/[0.05] border border-[#C92A2A]/30">
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C92A2A] mb-1">
                  What Founders Heard
                </div>
                <p className="text-sm text-[#141311] font-medium leading-relaxed">
                  &ldquo;{launch.whatFoundersHeard}&rdquo;
                </p>
              </div>
            </div>
          </div>

          {/* Right: Casualty Box */}
          <div className="md:w-48 shrink-0 border-2 border-[#C92A2A] bg-[#C92A2A]/[0.04] p-4 flex md:flex-col justify-between md:justify-center items-center md:items-start gap-3">
            <div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#C92A2A]">
                <Skull className="w-3.5 h-3.5" />
                <span>Sector Casualties</span>
              </div>
              <div className="mt-1 font-serif text-5xl sm:text-6xl leading-none text-[#C92A2A] tabular-nums">
                {launch.startupsKilled}
              </div>
              <div className="mt-1 font-mono text-[11px] font-semibold text-[#141311]">
                startups killed
              </div>
            </div>

            <div className="md:w-full md:pt-3 md:mt-1 md:border-t border-[#C92A2A]/25 space-y-1 font-mono text-[11px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#58544B]">VC Burned</span>
                <span className="font-bold text-[#141311]">
                  {formatMoney(launch.vcBurnedMillions)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#58544B]">Survival</span>
                <span className="font-bold text-[#C92A2A]">{launch.survivalRatePct}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notable Casualties Preview */}
        <div className="mt-5 pt-4 border-t border-dashed border-[#D6CFC1]">
          <div className="flex items-center justify-between mb-2.5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#58544B]">
              Notable Casualties in {launch.sector}
            </span>
            <button
              type="button"
              onClick={() => onOpenAutopsy(launch)}
              className="font-mono text-[11px] font-bold text-[#C92A2A] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View all {launch.casualties.length} dispatches</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {launch.casualties.slice(0, 2).map((c) => (
              <div
                key={c.id}
                className="p-3 border border-[#D6CFC1] bg-[#FAF7F0] flex flex-col justify-between gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#141311]">{c.name}</span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#EBE5D8] text-[#58544B]">
                        {c.batch} • ${c.raisedMillions}M
                      </span>
                    </div>
                    <p className="text-xs text-[#58544B] mt-0.5">{c.originalPitch}</p>
                  </div>
                  <span
                    className={`shrink-0 px-1.5 py-0.5 border font-mono text-[9px] font-bold uppercase tracking-wider ${statusPillClasses(c.status)}`}
                  >
                    {c.status}
                  </span>
                </div>
                <p className="text-xs italic text-[#141311] border-l-2 border-[#C92A2A]/50 pl-2.5">
                  &ldquo;{c.founderQuote}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-5 py-3 border-t border-[#141311]/15 bg-[#F5F1E8]/50 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPayRespect(launch.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-mono text-xs font-bold transition-colors cursor-pointer ${
              hasPaidRespect
                ? 'bg-[#141311] text-[#FFFDF8] border-[#141311]'
                : 'bg-[#FFFDF8] text-[#141311] border-[#141311] hover:bg-[#EBE5D8]'
            }`}
          >
            <Flower2 className="w-3.5 h-3.5 text-[#E03131]" />
            <span>Press F</span>
            <span className="opacity-80 tabular-nums">
              ({launch.respectsCount.toLocaleString()})
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D6CFC1] bg-[#FFFDF8] hover:border-[#141311] font-mono text-xs font-medium text-[#141311] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#2B6B46]" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Obituary</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-3">
          {!launch.userSubmitted && (
            <Link
              href={`/launch/${launch.id}`}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#58544B] hover:text-[#141311]"
            >
              <span>Permalink</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => onOpenAutopsy(launch)}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#141311] hover:text-[#C92A2A] cursor-pointer"
          >
            <span>Full Sector Autopsy</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  )
}
