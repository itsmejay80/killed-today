import { Flame, Plus, Skull, TrendingDown, Clock } from 'lucide-react'

interface MastheadProps {
  editionDate: string
  todayKilled: number
  todayVcBurnedMillions: number
  todayPivots: number
  todayLaunchesCount: number
  onOpenSimulator: () => void
}

function formatBillions(millions: number): string {
  if (millions >= 1000) {
    return `$${(millions / 1000).toFixed(2)}B`
  }
  return `$${millions}M`
}

export function Masthead({
  editionDate,
  todayKilled,
  todayVcBurnedMillions,
  todayPivots,
  todayLaunchesCount,
  onOpenSimulator,
}: MastheadProps) {
  return (
    <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
      {/* Top Edition Metadata Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#141311]/20 font-mono text-[11px] uppercase tracking-wider text-[#58544B]">
        <div className="flex items-center gap-3">
          <span>VOL. IV • ISSUE #348</span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">SAN FRANCISCO &amp; X.COM</span>
        </div>
        <div className="flex items-center gap-3">
          <span>{editionDate}</span>
          <span className="px-2 py-0.5 bg-[#C92A2A]/10 text-[#C92A2A] border border-[#C92A2A]/35 font-bold">
            DEFCON: WRAPPER
          </span>
        </div>
      </div>

      {/* Main Broadsheet Masthead */}
      <div className="py-6 sm:py-8 border-b-[3px] border-double border-[#141311] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#C92A2A] font-semibold mb-2">
            <span>† The Daily Big-AI Collateral Damage Index</span>
          </div>
          <h1 className="font-serif text-6xl sm:text-7xl lg:text-[84px] leading-[0.88] tracking-tight text-[#141311]">
            KILLED <span className="italic text-[#C92A2A]">TODAY</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base sm:text-lg text-[#58544B] leading-snug">
            Tracking everyday AI launches from the big labs—and counting exactly how many startups in the same sector got vaporized before lunch.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSimulator}
            className="inline-flex items-center justify-center gap-2.5 bg-[#141311] hover:bg-[#C92A2A] text-[#FFFDF8] px-5 py-3.5 font-mono text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer editorial-shadow-red"
          >
            <Plus className="w-4 h-4" />
            <span>Detonate a New Launch</span>
          </button>
          <span className="font-mono text-[11px] text-[#58544B]">
            {todayLaunchesCount} major releases tracked today • 0 moats confirmed
          </span>
        </div>
      </div>

      {/* Live Daily Casualty Scoreboard */}
      <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 border-2 border-[#141311] bg-[#FFFDF8] editorial-shadow">
        <div className="p-4 sm:p-5 border-b-2 lg:border-b-0 border-r-2 border-[#141311]">
          <div className="flex items-center justify-between text-[#C92A2A] font-mono text-[11px] font-bold uppercase tracking-wider">
            <span>Killed Today</span>
            <Skull className="w-4 h-4" />
          </div>
          <div className="mt-2 font-serif text-4xl sm:text-5xl leading-none text-[#C92A2A] tabular-nums">
            {todayKilled.toLocaleString()}
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-[#58544B]">
            startups in direct blast radius
          </div>
        </div>

        <div className="p-4 sm:p-5 border-b-2 lg:border-b-0 lg:border-r-2 border-[#141311]">
          <div className="flex items-center justify-between text-[#141311] font-mono text-[11px] font-bold uppercase tracking-wider">
            <span>VC Incinerated</span>
            <Flame className="w-4 h-4 text-[#B45309]" />
          </div>
          <div className="mt-2 font-serif text-4xl sm:text-5xl leading-none text-[#141311] tabular-nums">
            {formatBillions(todayVcBurnedMillions)}
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-[#58544B]">
            seed &amp; Series A paper value
          </div>
        </div>

        <div className="p-4 sm:p-5 border-r-2 border-[#141311]">
          <div className="flex items-center justify-between text-[#141311] font-mono text-[11px] font-bold uppercase tracking-wider">
            <span>Panic Pivots</span>
            <TrendingDown className="w-4 h-4 text-[#B45309]" />
          </div>
          <div className="mt-2 font-serif text-4xl sm:text-5xl leading-none text-[#141311] tabular-nums">
            {todayPivots.toLocaleString()}
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-[#58544B]">
            suddenly &ldquo;Enterprise Defense&rdquo;
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-[#141311] font-mono text-[11px] font-bold uppercase tracking-wider">
            <span>Avg. Time to Cope</span>
            <Clock className="w-4 h-4 text-[#58544B]" />
          </div>
          <div className="mt-2 font-serif text-4xl sm:text-5xl leading-none text-[#141311] tabular-nums">
            11m 42s
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-[#58544B]">
            until &ldquo;Validates our thesis!&rdquo; tweet
          </div>
        </div>
      </div>
    </header>
  )
}
