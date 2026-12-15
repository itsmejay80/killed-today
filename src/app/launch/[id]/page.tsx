import { ArrowLeft, Skull } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { COMPANY_META, INITIAL_LAUNCHES } from '@/data/launches'

interface LaunchPageProps {
  params: Promise<{ id: string }>
}

export async function generateStaticParams() {
  return INITIAL_LAUNCHES.map((launch) => ({ id: launch.id }))
}

export async function generateMetadata({ params }: LaunchPageProps): Promise<Metadata> {
  const { id } = await params
  const launch = INITIAL_LAUNCHES.find((l) => l.id === id)
  if (!launch) {
    return { title: 'Obituary Not Found — KILLED TODAY' }
  }
  return {
    title: `${launch.company} ${launch.productName} (${launch.startupsKilled} Killed) — KILLED TODAY`,
    description: launch.headline,
  }
}

function formatMoney(millions: number): string {
  return millions >= 1000 ? `$${(millions / 1000).toFixed(2)}B` : `$${millions}M`
}

export default async function LaunchAutopsyPage({ params }: LaunchPageProps) {
  const { id } = await params
  const launch = INITIAL_LAUNCHES.find((l) => l.id === id)

  if (!launch) {
    notFound()
  }

  const meta = COMPANY_META[launch.company]

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="mb-6 flex items-center justify-between border-b border-[#141311]/20 pb-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#141311] hover:text-[#C92A2A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Front Page</span>
        </Link>
        <span className="font-mono text-xs uppercase text-[#C92A2A] font-bold">
          † Official Sector Autopsy
        </span>
      </div>

      <article className="bg-[#FFFDF8] border-2 border-[#141311] editorial-shadow-red overflow-hidden">
        <div className="px-6 py-4 bg-[#141311] text-[#FFFDF8] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest">
            <Skull className="w-4 h-4 text-[#E03131]" />
            <span>
              {launch.company} • {launch.productName}
            </span>
          </div>
          <span className="font-mono text-xs text-[#D6CFC1]">{launch.timestampLabel}</span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span
                className={`px-2 py-0.5 border font-mono text-[11px] font-bold uppercase ${meta.badgeBg} ${meta.badgeText}`}
              >
                {meta.shortTag}
              </span>
              <span className="font-mono text-xs uppercase tracking-wider text-[#58544B]">
                {launch.sector}
              </span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl leading-[1.03] text-[#141311]">
              {launch.headline}
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border-2 border-[#141311] bg-[#F5F1E8]">
            <div className="p-4 border-b-2 sm:border-b-0 border-r-2 border-[#141311]">
              <div className="font-mono text-[10px] uppercase text-[#58544B]">Startups Killed</div>
              <div className="font-serif text-4xl text-[#C92A2A] tabular-nums">
                {launch.startupsKilled}
              </div>
            </div>
            <div className="p-4 border-b-2 sm:border-b-0 sm:border-r-2 border-[#141311]">
              <div className="font-mono text-[10px] uppercase text-[#58544B]">VC Burned</div>
              <div className="font-serif text-4xl text-[#141311] tabular-nums">
                {formatMoney(launch.vcBurnedMillions)}
              </div>
            </div>
            <div className="p-4 border-r-2 border-[#141311]">
              <div className="font-mono text-[10px] uppercase text-[#58544B]">Survival Rate</div>
              <div className="font-serif text-4xl text-[#C92A2A] tabular-nums">
                {launch.survivalRatePct}%
              </div>
            </div>
            <div className="p-4">
              <div className="font-mono text-[10px] uppercase text-[#58544B]">Panic Pivots</div>
              <div className="font-serif text-4xl text-[#141311] tabular-nums">
                {launch.panicPivots}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-[#F5F1E8] border border-[#D6CFC1]">
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#58544B] mb-1">
                The Keynote Pitch
              </div>
              <p className="text-sm text-[#141311] leading-relaxed">
                &ldquo;{launch.officialPitch}&rdquo;
              </p>
            </div>
            <div className="p-4 bg-[#C92A2A]/[0.06] border border-[#C92A2A]/35">
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#C92A2A] mb-1">
                What Founders Heard
              </div>
              <p className="text-sm text-[#141311] font-medium leading-relaxed">
                &ldquo;{launch.whatFoundersHeard}&rdquo;
              </p>
            </div>
          </div>

          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-[#141311] pb-2 mb-3 border-b border-[#D6CFC1]">
              Confirmed Casualties in {launch.sector} ({launch.casualties.length} Featured)
            </h2>
            <div className="space-y-3">
              {launch.casualties.map((c) => (
                <div
                  key={c.id}
                  className="p-4 border border-[#141311]/25 bg-[#FAF7F0] space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-base text-[#141311]">{c.name}</span>
                      <span className="font-mono text-xs text-[#58544B]">{c.domain}</span>
                      <span className="px-1.5 py-0.5 bg-[#EBE5D8] font-mono text-[10px] font-semibold text-[#141311]">
                        {c.batch} • ${c.raisedMillions}M raised
                      </span>
                    </div>
                    <span className="rubber-stamp px-2 py-0.5 text-[10px] text-[#C92A2A] border-[#C92A2A]">
                      {c.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#58544B]">
                    <span className="font-semibold text-[#141311]">Former pitch:</span>{' '}
                    {c.originalPitch}
                  </p>
                  <blockquote className="text-sm italic text-[#141311] border-l-2 border-[#C92A2A] pl-3">
                    &ldquo;{c.founderQuote}&rdquo;
                  </blockquote>
                </div>
              ))}
            </div>
          </div>
        </div>
      </article>
    </div>
  )
}
