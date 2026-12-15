'use client'

import { Flame, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { AiLaunch, CompanyId } from '@/types'
import { generateSimulatedLaunch } from '@/utils/satireEngine'

interface SimulateLaunchModalProps {
  open: boolean
  onClose: () => void
  onCreateLaunch: (launch: AiLaunch) => void
}

const COMPANIES: CompanyId[] = [
  'OpenAI',
  'Anthropic',
  'Google',
  'Apple',
  'Meta',
  'Microsoft',
  'xAI',
  'Perplexity',
]

const PRESETS = [
  {
    company: 'Anthropic' as CompanyId,
    productName: 'Claude Tax CPA',
    sector: 'AI Accounting & Tax Filing',
    officialPitch:
      'Upload your W-2s, receipts, and crypto trades—Claude files your taxes directly with the IRS for $0 extra.',
  },
  {
    company: 'OpenAI' as CompanyId,
    productName: 'ChatGPT Legal Counsel',
    sector: 'AI Contract Review & LegalTech',
    officialPitch:
      'One-click redlining, NDA negotiation, and automated Delaware C-Corp incorporation right inside ChatGPT.',
  },
  {
    company: 'Google' as CompanyId,
    productName: 'Gemini Recruiter',
    sector: 'AI Recruiting & Talent Screening',
    officialPitch:
      'Native hiring agent across Gmail and Meet that screens resumes, runs first-round interviews, and drafts offers.',
  },
]

export function SimulateLaunchModal({
  open,
  onClose,
  onCreateLaunch,
}: SimulateLaunchModalProps) {
  const [company, setCompany] = useState<CompanyId>('OpenAI')
  const [productName, setProductName] = useState('')
  const [sector, setSector] = useState('')
  const [officialPitch, setOfficialPitch] = useState('')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!productName.trim() || !sector.trim() || !officialPitch.trim()) return

    const created = generateSimulatedLaunch({
      company,
      productName,
      sector,
      officialPitch,
    })
    onCreateLaunch(created)
    setProductName('')
    setSector('')
    setOfficialPitch('')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141311]/75 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#FFFDF8] border-2 border-[#141311] editorial-shadow-red overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#C92A2A] text-[#FFFDF8] flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest">
            <Flame className="w-4 h-4" />
            <span>Blast Radius Simulator — Detonate a Launch</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close launch simulator"
            className="p-1 text-[#FFFDF8]/80 hover:text-[#FFFDF8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-sm text-[#58544B]">
            Did a Big AI lab just drop a new feature? Log it below (or test a hypothetical keynote) to compute instant sector casualties and add it to today&apos;s front page.
          </p>

          {/* Quick presets */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#58544B] mb-1.5">
              Quick Hypothetical Presets
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.productName}
                  type="button"
                  onClick={() => {
                    setCompany(p.company)
                    setProductName(p.productName)
                    setSector(p.sector)
                    setOfficialPitch(p.officialPitch)
                  }}
                  className="px-2.5 py-1 bg-[#F5F1E8] hover:bg-[#EBE5D8] border border-[#D6CFC1] font-mono text-[11px] text-[#141311] cursor-pointer"
                >
                  {p.company}: {p.productName}
                </button>
              ))}
            </div>
          </div>

          {/* Company picker */}
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#141311] mb-1.5">
              Big AI Lab
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {COMPANIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCompany(c)}
                  className={`py-2 px-2 border font-mono text-xs font-bold transition-colors cursor-pointer ${
                    company === c
                      ? 'bg-[#141311] text-[#FFFDF8] border-[#141311]'
                      : 'bg-[#FFFDF8] text-[#141311] border-[#D6CFC1] hover:border-[#141311]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="productName"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#141311] mb-1"
              >
                Launch / Feature Name
              </label>
              <input
                id="productName"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g., Claude CRM"
                className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#141311]/40 focus:border-[#C92A2A] focus:outline-none text-sm text-[#141311]"
              />
            </div>

            <div>
              <label
                htmlFor="sector"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#141311] mb-1"
              >
                Target Startup Sector
              </label>
              <input
                id="sector"
                required
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="e.g., AI Sales & CRM Tools"
                className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#141311]/40 focus:border-[#C92A2A] focus:outline-none text-sm text-[#141311]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="officialPitch"
              className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#141311] mb-1"
            >
              The 1-Sentence Keynote Pitch
            </label>
            <textarea
              id="officialPitch"
              required
              rows={3}
              value={officialPitch}
              onChange={(e) => setOfficialPitch(e.target.value)}
              placeholder="e.g., Users can now build entire automated customer pipelines directly from a single prompt inside the main app."
              className="w-full px-3 py-2 bg-[#FAF7F0] border border-[#141311]/40 focus:border-[#C92A2A] focus:outline-none text-sm text-[#141311] resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-[#D6CFC1] font-mono text-xs font-bold uppercase text-[#58544B] hover:border-[#141311] hover:text-[#141311] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C92A2A] hover:bg-[#141311] text-[#FFFDF8] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer editorial-shadow-sm"
            >
              <Flame className="w-4 h-4" />
              <span>Detonate &amp; Count Casualties</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
