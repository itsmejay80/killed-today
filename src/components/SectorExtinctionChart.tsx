'use client'

import { BarChart3 } from 'lucide-react'
import type { AiLaunch } from '@/types'

interface SectorExtinctionChartProps {
  launches: AiLaunch[]
  selectedSector: string | null
  onSelectSector: (sector: string | null) => void
}

export function SectorExtinctionChart({
  launches,
  selectedSector,
  onSelectSector,
}: SectorExtinctionChartProps) {
  const sectorMap = new Map<string, { killed: number; vc: number }>()
  for (const l of launches) {
    const prev = sectorMap.get(l.sector) ?? { killed: 0, vc: 0 }
    sectorMap.set(l.sector, {
      killed: prev.killed + l.startupsKilled,
      vc: prev.vc + l.vcBurnedMillions,
    })
  }

  const ranked = Array.from(sectorMap.entries())
    .map(([sector, stats]) => ({ sector, ...stats }))
    .sort((a, b) => b.killed - a.killed)
    .slice(0, 6)

  const maxKilled = Math.max(...ranked.map((r) => r.killed), 1)

  return (
    <section className="bg-[#FFFDF8] border-2 border-[#141311] p-5 editorial-shadow">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#D6CFC1]">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#C92A2A]" />
          <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#141311]">
            Hardest-Hit Sectors
          </h3>
        </div>
        {selectedSector && (
          <button
            type="button"
            onClick={() => onSelectSector(null)}
            className="font-mono text-[10px] uppercase font-bold text-[#C92A2A] hover:underline cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      <div className="space-y-3.5">
        {ranked.map((item) => {
          const pct = Math.max(10, Math.round((item.killed / maxKilled) * 100))
          const active = selectedSector === item.sector
          return (
            <button
              key={item.sector}
              type="button"
              onClick={() => onSelectSector(active ? null : item.sector)}
              className={`w-full text-left group cursor-pointer transition-opacity ${
                selectedSector && !active ? 'opacity-50 hover:opacity-85' : ''
              }`}
            >
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <span className="text-xs font-semibold text-[#141311] group-hover:text-[#C92A2A] truncate">
                  {item.sector}
                </span>
                <span className="font-mono text-xs font-bold text-[#C92A2A] shrink-0 tabular-nums">
                  {item.killed}†
                </span>
              </div>
              <div className="h-2.5 w-full bg-[#EBE5D8] border border-[#141311]/20 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    active ? 'bg-[#141311]' : 'bg-[#C92A2A]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          )
        })}
      </div>

      <p className="mt-4 pt-3 border-t border-dashed border-[#D6CFC1] font-mono text-[10px] text-[#58544B]">
        Click any sector bar to filter today&apos;s casualty dispatches.
      </p>
    </section>
  )
}
