import launchesData from './launches.json'
import type { AiLaunch, CompanyId } from '../types'

export const COMPANY_META: Record<
  CompanyId,
  { badgeBg: string; badgeText: string; shortTag: string }
> = {
  Anthropic: {
    badgeBg: 'bg-[#D97757]/15 border-[#B45309]/40',
    badgeText: 'text-[#8C3B1C]',
    shortTag: 'ANTHROPIC',
  },
  OpenAI: {
    badgeBg: 'bg-[#141311]/10 border-[#141311]/40',
    badgeText: 'text-[#141311]',
    shortTag: 'OPENAI',
  },
  Google: {
    badgeBg: 'bg-[#1D4ED8]/10 border-[#1D4ED8]/35',
    badgeText: 'text-[#1E40AF]',
    shortTag: 'GOOGLE',
  },
  Apple: {
    badgeBg: 'bg-[#52525B]/12 border-[#52525B]/35',
    badgeText: 'text-[#27272A]',
    shortTag: 'APPLE',
  },
  Meta: {
    badgeBg: 'bg-[#0369A1]/10 border-[#0369A1]/35',
    badgeText: 'text-[#075985]',
    shortTag: 'META',
  },
  Microsoft: {
    badgeBg: 'bg-[#0F766E]/10 border-[#0F766E]/35',
    badgeText: 'text-[#115E59]',
    shortTag: 'MICROSOFT',
  },
  xAI: {
    badgeBg: 'bg-[#18181B]/12 border-[#18181B]/40',
    badgeText: 'text-[#18181B]',
    shortTag: 'xAI',
  },
  Perplexity: {
    badgeBg: 'bg-[#0E7490]/10 border-[#0E7490]/35',
    badgeText: 'text-[#155E75]',
    shortTag: 'PERPLEXITY',
  },
}

export const INITIAL_LAUNCHES: AiLaunch[] = launchesData.launches as AiLaunch[]

export const TICKER_HEADLINES: string[] = launchesData.tickerHeadlines
