'use client'

import { Filter, RotateCcw, Search, Skull } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AutopsyModal } from '@/components/AutopsyModal'
import { LaunchCard } from '@/components/LaunchCard'
import { Masthead } from '@/components/Masthead'
import { SectorExtinctionChart } from '@/components/SectorExtinctionChart'
import { SimulateLaunchModal } from '@/components/SimulateLaunchModal'
import { SurvivalChecker } from '@/components/SurvivalChecker'
import { TickerBar } from '@/components/TickerBar'
import type { AiLaunch, CompanyId, TimeBucket } from '@/types'

const STORAGE_KEY_LAUNCHES = 'killed-today-user-launches-v1'
const STORAGE_KEY_RESPECTS = 'killed-today-respects-v1'

const COMPANIES_FILTER: Array<CompanyId | 'ALL'> = [
  'ALL',
  'Anthropic',
  'OpenAI',
  'Google',
  'Microsoft',
  'Apple',
  'Meta',
  'xAI',
  'Perplexity',
]

interface KilledTodayAppProps {
  initialLaunches: AiLaunch[]
  initialTicker: string[]
  editionDate: string
}

export function KilledTodayApp({
  initialLaunches,
  initialTicker,
  editionDate,
}: KilledTodayAppProps) {
  const [userLaunches, setUserLaunches] = useState<AiLaunch[]>([])
  const [respectIds, setRespectIds] = useState<string[]>([])
  const [hydrated, setHydrated] = useState(false)

  const [timeFilter, setTimeFilter] = useState<TimeBucket | 'all'>('today')
  const [companyFilter, setCompanyFilter] = useState<CompanyId | 'ALL'>('ALL')
  const [sectorFilter, setSectorFilter] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'newest' | 'deadliest' | 'vc-burned'>('newest')

  const [activeAutopsyId, setActiveAutopsyId] = useState<string | null>(null)
  const [simulatorOpen, setSimulatorOpen] = useState(false)

  useEffect(() => {
    try {
      const savedLaunches = localStorage.getItem(STORAGE_KEY_LAUNCHES)
      if (savedLaunches) {
        setUserLaunches(JSON.parse(savedLaunches) as AiLaunch[])
      }
      const savedRespects = localStorage.getItem(STORAGE_KEY_RESPECTS)
      if (savedRespects) {
        setRespectIds(JSON.parse(savedRespects) as string[])
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY_LAUNCHES, JSON.stringify(userLaunches))
    } catch {
      // ignore
    }
  }, [userLaunches, hydrated])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY_RESPECTS, JSON.stringify(respectIds))
    } catch {
      // ignore
    }
  }, [respectIds, hydrated])

  const allLaunches = useMemo(() => {
    const merged = [...userLaunches, ...initialLaunches]
    return merged.map((launch) => ({
      ...launch,
      respectsCount:
        launch.respectsCount + (respectIds.includes(launch.id) ? 1 : 0),
    }))
  }, [userLaunches, initialLaunches, respectIds])

  const todayStats = useMemo(() => {
    const todays = allLaunches.filter((l) => l.timeBucket === 'today')
    return {
      killed: todays.reduce((acc, l) => acc + l.startupsKilled, 0),
      vcBurned: todays.reduce((acc, l) => acc + l.vcBurnedMillions, 0),
      pivots: todays.reduce((acc, l) => acc + l.panicPivots, 0),
      count: todays.length,
    }
  }, [allLaunches])

  const tickerItems = useMemo(() => {
    const userHeadlines = userLaunches.map(
      (l) =>
        `JUST IN: ${l.company} ships ${l.productName} → ${l.startupsKilled} ${l.sector.toLowerCase()} startups immediately enter crisis mode`
    )
    return [...userHeadlines, ...initialTicker]
  }, [userLaunches, initialTicker])

  const filteredLaunches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = allLaunches.filter((l) => {
      if (timeFilter !== 'all' && l.timeBucket !== timeFilter) return false
      if (companyFilter !== 'ALL' && l.company !== companyFilter) return false
      if (sectorFilter && l.sector !== sectorFilter) return false
      if (q) {
        const hay =
          `${l.company} ${l.productName} ${l.sector} ${l.headline} ${l.officialPitch} ${l.casualties.map((c) => c.name).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    if (sortBy === 'deadliest') {
      return [...list].sort((a, b) => b.startupsKilled - a.startupsKilled)
    }
    if (sortBy === 'vc-burned') {
      return [...list].sort((a, b) => b.vcBurnedMillions - a.vcBurnedMillions)
    }
    return list
  }, [allLaunches, timeFilter, companyFilter, sectorFilter, searchQuery, sortBy])

  const activeAutopsy = useMemo(
    () => allLaunches.find((l) => l.id === activeAutopsyId) ?? null,
    [allLaunches, activeAutopsyId]
  )

  const handlePayRespect = (id: string) => {
    setRespectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleCreateLaunch = (newLaunch: AiLaunch) => {
    setUserLaunches((prev) => [newLaunch, ...prev])
    setTimeFilter('today')
    setCompanyFilter('ALL')
    setSectorFilter(null)
    setSearchQuery('')
  }

  const hasActiveFilters =
    companyFilter !== 'ALL' || sectorFilter !== null || searchQuery.trim() !== ''

  return (
    <div className="min-h-screen flex flex-col">
      <TickerBar items={tickerItems} />

      <Masthead
        editionDate={editionDate}
        todayKilled={todayStats.killed}
        todayVcBurnedMillions={todayStats.vcBurned}
        todayPivots={todayStats.pivots}
        todayLaunchesCount={todayStats.count}
        onOpenSimulator={() => setSimulatorOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filter & Controls Ribbon */}
        <section className="bg-[#FFFDF8] border-2 border-[#141311] p-4 mb-7 editorial-shadow-sm space-y-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Time Tabs */}
            <div className="inline-flex border border-[#141311] bg-[#F5F1E8] p-0.5 self-start">
              {(
                [
                  { id: 'today', label: `Today (${todayStats.count})` },
                  { id: 'yesterday', label: 'Yesterday' },
                  { id: 'all', label: `All Dispatches (${allLaunches.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTimeFilter(tab.id)}
                  className={`px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    timeFilter === tab.id
                      ? 'bg-[#141311] text-[#FFFDF8]'
                      : 'text-[#58544B] hover:text-[#141311]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search & Sort */}
            <div className="flex flex-wrap items-center gap-2.5 flex-1 md:justify-end">
              <div className="relative flex-1 sm:flex-initial sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#58544B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search launch, sector, startup..."
                  className="w-full pl-8 pr-3 py-1.5 bg-[#FAF7F0] border border-[#141311]/35 focus:border-[#C92A2A] focus:outline-none text-xs text-[#141311]"
                />
              </div>

              <div className="inline-flex items-center gap-1.5 font-mono text-xs">
                <Filter className="w-3.5 h-3.5 text-[#58544B]" />
                <select
                  aria-label="Sort launches"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'newest' | 'deadliest' | 'vc-burned')
                  }
                  className="bg-[#FAF7F0] border border-[#141311]/35 px-2.5 py-1.5 text-xs font-bold text-[#141311] focus:outline-none focus:border-[#C92A2A] cursor-pointer"
                >
                  <option value="newest">Sort: Latest Drop</option>
                  <option value="deadliest">Sort: Most Killed</option>
                  <option value="vc-burned">Sort: Most VC Burned</option>
                </select>
              </div>
            </div>
          </div>

          {/* Company Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-[#EBE5D8]">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#58544B] mr-1">
              Lab:
            </span>
            {COMPANIES_FILTER.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCompanyFilter(c)}
                className={`px-2.5 py-1 border font-mono text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                  companyFilter === c
                    ? 'bg-[#C92A2A] text-[#FFFDF8] border-[#C92A2A]'
                    : 'bg-[#FAF7F0] text-[#141311] border-[#D6CFC1] hover:border-[#141311]'
                }`}
              >
                {c}
              </button>
            ))}

            {sectorFilter && (
              <span className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#141311] text-[#FFFDF8] font-mono text-[11px]">
                <span>Sector: {sectorFilter}</span>
                <button
                  type="button"
                  onClick={() => setSectorFilter(null)}
                  className="text-[#FCA5A5] hover:text-white font-bold cursor-pointer"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </section>

        {/* Main 2-Column Editorial Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Column: Launch Casualty Feed */}
          <div className="lg:col-span-8 space-y-6">
            {filteredLaunches.length > 0 ? (
              filteredLaunches.map((launch) => (
                <LaunchCard
                  key={launch.id}
                  launch={launch}
                  hasPaidRespect={respectIds.includes(launch.id)}
                  onPayRespect={handlePayRespect}
                  onOpenAutopsy={(item) => setActiveAutopsyId(item.id)}
                />
              ))
            ) : (
              <div className="bg-[#FFFDF8] border-2 border-[#141311] p-10 text-center editorial-shadow">
                <Skull className="w-8 h-8 text-[#C92A2A] mx-auto mb-3" />
                <h3 className="font-serif text-3xl text-[#141311]">
                  No confirmed casualties match those filters
                </h3>
                <p className="mt-2 text-sm text-[#58544B]">
                  Either those startups miraculously survived, or you should switch back to &ldquo;All Dispatches&rdquo;.
                </p>
                <div className="mt-4 flex items-center justify-center gap-3">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setCompanyFilter('ALL')
                        setSectorFilter(null)
                        setSearchQuery('')
                        setTimeFilter('all')
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#141311] text-[#FFFDF8] font-mono text-xs font-bold uppercase cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset All Filters</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Rail: Interactive Tools & Sector Mortality */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-6">
            <SurvivalChecker />

            <SectorExtinctionChart
              launches={allLaunches}
              selectedSector={sectorFilter}
              onSelectSector={(sector) => {
                setSectorFilter(sector)
                if (sector) setTimeFilter('all')
              }}
            />

            {/* Satirical Editorial Note Box */}
            <div className="bg-[#FFFDF8] border-2 border-[#141311] p-5 editorial-shadow-sm space-y-2.5">
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C92A2A]">
                Editorial Methodology
              </div>
              <p className="text-xs text-[#58544B] leading-relaxed">
                Casualty counts are satirically estimated by cross-referencing each keynote announcement against the number of Seed decks containing the phrase{' '}
                <span className="font-mono text-[#141311]">&ldquo;verticalized agentic workflow&rdquo;</span>.
              </p>
              <p className="text-xs text-[#58544B] leading-relaxed">
                No real startups were harmed by this website—only by Tuesday 10:00 AM PST blog posts.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <footer className="mt-12 border-t-2 border-[#141311] bg-[#EBE5D8]/70 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs text-[#58544B]">
          <div>
            <span className="font-bold text-[#141311]">KILLED TODAY</span> — Satirical Daily AI Startup Obituary Desk (Next.js App Router)
          </div>
          <div>Built for laughs. Press F to pay respects to your favorite wrapper.</div>
        </div>
      </footer>

      <AutopsyModal
        launch={activeAutopsy}
        hasPaidRespect={activeAutopsy ? respectIds.includes(activeAutopsy.id) : false}
        onPayRespect={handlePayRespect}
        onClose={() => setActiveAutopsyId(null)}
      />

      <SimulateLaunchModal
        open={simulatorOpen}
        onClose={() => setSimulatorOpen(false)}
        onCreateLaunch={handleCreateLaunch}
      />
    </div>
  )
}
