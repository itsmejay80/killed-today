import type { AiLaunch, CasualtyStatus, CompanyId, StartupCasualty, SurvivalVerdict } from '../types'

const NAME_PREFIXES = [
  'Hyper',
  'Auto',
  'Omni',
  'Prompt',
  'Flow',
  'Agent',
  'Nova',
  'Synth',
  'Pulse',
  'Cortex',
  'Pilot',
  'Velo',
  'Clarify',
  'Brief',
  'Snap',
  'Craft',
]

const NAME_SUFFIXES = [
  'ly.ai',
  'OS',
  'Pilot',
  'Mind',
  'HQ',
  'Forge',
  'Deck',
  'Flow',
  'Genie',
  'Buddy',
  'Stack',
  'Labs',
]

const BATCHES = ['YC W25', 'YC S24', 'YC W24', 'Seed', 'Series A', 'Pre-Seed', 'Stealth (Was)']

const COPE_QUOTES: Record<CasualtyStatus, string[]> = {
  'COPING ON X': [
    'Actually, this announcement validates our entire market! Distribution & taste win long-term. Thread (1/16) 🧵',
    'Big Tech only builds for the 80% use case. We own the deeply nuanced 20% who want dark-mode toggles.',
    'Excited to see the foundation labs finally catch up to what we shipped 3 months ago (using their API).',
  ],
  'PIVOTING TO B2B': [
    'We were never a consumer app. Today we are proud to unveil our Sovereign Defense & Regulated Healthcare platform.',
    'Great launch! We are now pivoting to be the enterprise observability & governance layer for this exact feature.',
    'Effective immediately, we are targeting Fortune 500 compliance teams who aren’t allowed to use the real thing yet.',
  ],
  VAPORIZED: [
    'Domain now redirects to a 4,000-word Medium post titled "Why Timing Is Everything".',
    'Founder bio updated to: "Ex-Founder | Advisor | Building in stealth (definitely not another wrapper)".',
    'Our investors just sent a calendar invite titled "Quick Sync :)" with no agenda.',
  ],
  'OPEN-SOURCING': [
    'We have always believed in open innovation, which is why we are open-sourcing our repo and moving to Lisbon.',
    'Giving our codebase back to the community! Please star the repo so our resumes look active.',
  ],
  'ACQUI-HIRED ($0)': [
    'Thrilled to share our team is joining a Series C company for an undisclosed sum (two MacBooks and a referral bonus).',
    'Sold the domain name and our waitlist of 9,000 bots for enough to cover our AWS bill.',
  ],
}

function hashString(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

export function generateSimulatedLaunch(params: {
  company: CompanyId
  productName: string
  sector: string
  officialPitch: string
}): AiLaunch {
  const seed = hashString(
    `${params.company}-${params.productName}-${params.sector}-${params.officialPitch}-${Date.now()}`
  )

  const startupsKilled = 95 + (seed % 640)
  const vcBurnedMillions = Math.round((startupsKilled * (1.8 + ((seed % 32) / 10))) / 5) * 5
  const survivalRatePct = Number((1.4 + ((seed % 75) / 10)).toFixed(1))
  const panicPivots = Math.max(18, Math.round(startupsKilled * 0.28))

  const defconLevel: AiLaunch['defconLevel'] =
    startupsKilled >= 450
      ? 'EXTINCTION'
      : startupsKilled >= 280
        ? 'CRITICAL'
        : startupsKilled >= 160
          ? 'SEVERE'
          : 'ELEVATED'

  const statuses: CasualtyStatus[] = [
    'COPING ON X',
    'PIVOTING TO B2B',
    'VAPORIZED',
    'OPEN-SOURCING',
  ]

  const casualties: StartupCasualty[] = [0, 1, 2].map((idx) => {
    const subHash = hashString(`${seed}-${idx}-${params.sector}`)
    const prefix = NAME_PREFIXES[subHash % NAME_PREFIXES.length]
    const suffix = NAME_SUFFIXES[(subHash >> 3) % NAME_SUFFIXES.length]
    const name = `${prefix}${suffix}`
    const cleanDomain = name.toLowerCase().replace(/[^a-z0-9.]/g, '') + (name.includes('.') ? '' : '.ai')
    const status = statuses[(subHash + idx) % statuses.length]
    const quotes = COPE_QUOTES[status]
    const founderQuote = quotes[subHash % quotes.length]
    const raisedMillions = Number((1.4 + ((subHash % 260) / 10)).toFixed(1))
    const mins = 3 + (subHash % 38)
    const secs = 10 + (subHash % 49)

    return {
      id: `sim-cas-${seed}-${idx}`,
      name,
      domain: cleanDomain,
      batch: BATCHES[subHash % BATCHES.length],
      raisedMillions,
      originalPitch: `AI-powered ${params.sector.toLowerCase()} copilot for modern teams.`,
      status,
      founderQuote,
      timeToCope: `${mins}m ${secs}s`,
    }
  })

  return {
    id: `sim-${seed}`,
    company: params.company,
    productName: params.productName.trim(),
    sector: params.sector.trim(),
    timeBucket: 'today',
    timestampLabel: 'JUST NOW • LIVE WIRE',
    headline: `${params.company} unveils ${params.productName.trim()}; ${startupsKilled} ${params.sector.toLowerCase()} startups immediately enter crisis mode`,
    officialPitch: params.officialPitch.trim(),
    whatFoundersHeard: `Your entire ${params.sector.toLowerCase()} roadmap just became a free toggle inside ${params.company}'s settings menu.`,
    startupsKilled,
    vcBurnedMillions,
    survivalRatePct,
    panicPivots,
    defconLevel,
    respectsCount: 1,
    userSubmitted: true,
    casualties,
  }
}

export function evaluateStartupSurvival(pitch: string): SurvivalVerdict {
  const lower = pitch.toLowerCase().trim()
  const h = hashString(lower || 'ai wrapper')

  const instantKillKeywords: Array<{
    terms: string[]
    killer: CompanyId
    feature: string
    reason: string
    pivot: string
  }> = [
    {
      terms: ['widget', 'phone', 'homescreen', 'home screen', 'lock screen', 'ios'],
      killer: 'Anthropic',
      feature: 'Claude Phone Widgets',
      reason: 'Anthropic literally just shipped this before lunch. You are reading your own obituary.',
      pivot: 'Pivot to selling physical screen protectors with a QR code.',
    },
    {
      terms: ['browser', 'scrape', 'click', 'workflow', 'rpa', 'automate web', 'skydive'],
      killer: 'OpenAI',
      feature: 'OpenAI Skydive',
      reason: 'OpenAI Skydive already runs parallel cloud browsers natively. Investors are currently ghosting this category.',
      pivot: 'Rebrand as "AI Agent Firewall & Compliance Auditing for Regulated Banks".',
    },
    {
      terms: ['email', 'gmail', 'inbox', 'calendar', 'meeting', 'schedule', 'executive assistant'],
      killer: 'Google',
      feature: 'Google Gemini Agent',
      reason: 'Google owns Gmail, Calendar, and Docs. Bundling it for $0 leaves negative room for a $29/mo SaaS.',
      pivot: 'Build an AI assistant exclusively for people who refuse to leave Yahoo Mail.',
    },
    {
      terms: ['pdf', 'summarize', 'chat with', 'document', 'notes', 'second brain'],
      killer: 'Apple',
      feature: 'Siri Memory Canvas + Every Model Ever',
      reason: '"Chat with your PDF" has been killed 14 separate times since 2023. This would be fatality #15.',
      pivot: 'Claim you have a "verticalized legal reasoning graph" and charge $40,000/yr to law firms.',
    },
    {
      terms: ['slide', 'deck', 'powerpoint', 'presentation', 'pitch'],
      killer: 'xAI',
      feature: 'Grok Slide Deck',
      reason: 'Every major suite already generates slides in 4 seconds, and nobody reads them anyway.',
      pivot: 'Pivot to an AI that summarizes AI-generated slide decks back into 3 bullet points.',
    },
    {
      terms: ['excel', 'spreadsheet', 'finance', 'accounting', 'fp&a'],
      killer: 'Microsoft',
      feature: 'Copilot Excel Architect',
      reason: 'Trying to pull finance teams out of Excel is a rite of passage that ends in tears and a plugin.',
      pivot: 'Become a boutique Excel consulting agency and tell VCs it is "AI-enabled services".',
    },
    {
      terms: ['voice', 'podcast', 'tts', 'dubbing', 'audio'],
      killer: 'Meta',
      feature: 'Llama Studio Voice',
      reason: 'Open-weights real-time voice models just pushed API margins toward zero.',
      pivot: 'Pivot to AI voice verification that detects whether a caller is also using Llama Studio Voice.',
    },
  ]

  for (const rule of instantKillKeywords) {
    if (rule.terms.some((t) => lower.includes(t))) {
      const score = 2 + (h % 11)
      return {
        score,
        label: 'DEAD ON ARRIVAL',
        likelyKiller: rule.killer,
        killerFeatureName: rule.feature,
        daysUntilSherlocked: 0,
        diagnosis: rule.reason,
        recommendedPivot: rule.pivot,
      }
    }
  }

  const defensibleTerms = ['hardware', 'plumbing', 'biotech', 'robotics', 'factory', 'clinic', 'construction', 'semiconductor', 'restaurant']
  if (defensibleTerms.some((t) => lower.includes(t))) {
    const score = 74 + (h % 21)
    return {
      score,
      label: 'SURPRISINGLY ALIVE',
      likelyKiller: 'OpenAI',
      killerFeatureName: 'OpenAI Physical World (Q4 2029)',
      daysUntilSherlocked: 620 + (h % 500),
      diagnosis:
        'Big AI labs hate touching atoms, regulations, and unglamorous real-world logistics. Your moat might actually survive two keynotes.',
      recommendedPivot: 'Don’t pivot! Just avoid adding "Agentic" to your domain name so you don’t attract lightning.',
    }
  }

  const score = 14 + (h % 48)
  const killers: CompanyId[] = ['OpenAI', 'Anthropic', 'Google', 'Microsoft', 'Apple']
  const likelyKiller = killers[h % killers.length]
  const days = score < 30 ? 9 + (h % 28) : 45 + (h % 110)

  return {
    score,
    label: score < 32 ? 'ONE KEYNOTE AWAY' : 'PIVOT THIS WEEKEND',
    likelyKiller,
    killerFeatureName: `${likelyKiller} Native ${pitch.split(' ').slice(0, 2).join(' ') || 'Studio'}`,
    daysUntilSherlocked: days,
    diagnosis:
      score < 32
        ? `This reads suspiciously like a 3-minute demo segment at ${likelyKiller}'s next developer livestream.`
        : `You have a narrow window before ${likelyKiller} bundles 80% of this as a free sidebar feature.`,
    recommendedPivot:
      'Lock in 3-year enterprise contracts with gnarly on-prem integrations before the next Tuesday blog post.',
  }
}
