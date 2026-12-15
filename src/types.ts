export type CompanyId =
  | 'Anthropic'
  | 'OpenAI'
  | 'Google'
  | 'Apple'
  | 'Meta'
  | 'Microsoft'
  | 'xAI'
  | 'Perplexity'

export type CasualtyStatus =
  | 'VAPORIZED'
  | 'PIVOTING TO B2B'
  | 'COPING ON X'
  | 'OPEN-SOURCING'
  | 'ACQUI-HIRED ($0)'

export type TimeBucket = 'today' | 'yesterday' | 'this-week'

export interface StartupCasualty {
  id: string
  name: string
  domain: string
  batch: string
  raisedMillions: number
  originalPitch: string
  status: CasualtyStatus
  founderQuote: string
  timeToCope: string
}

export interface AiLaunch {
  id: string
  company: CompanyId
  productName: string
  sector: string
  timeBucket: TimeBucket
  timestampLabel: string
  headline: string
  officialPitch: string
  whatFoundersHeard: string
  startupsKilled: number
  vcBurnedMillions: number
  survivalRatePct: number
  panicPivots: number
  defconLevel: 'EXTINCTION' | 'CRITICAL' | 'SEVERE' | 'ELEVATED'
  respectsCount: number
  featured?: boolean
  userSubmitted?: boolean
  casualties: StartupCasualty[]
}

export interface SurvivalVerdict {
  score: number // 0 = dead immediately, 100 = bulletproof
  label: 'DEAD ON ARRIVAL' | 'ONE KEYNOTE AWAY' | 'PIVOT THIS WEEKEND' | 'SURPRISINGLY ALIVE'
  likelyKiller: CompanyId
  killerFeatureName: string
  daysUntilSherlocked: number
  diagnosis: string
  recommendedPivot: string
}
