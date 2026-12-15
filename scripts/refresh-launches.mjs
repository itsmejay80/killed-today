#!/usr/bin/env node
/**
 * Daily Casualty Refresh Script for KILLED TODAY
 *
 * Fetches recent Big-AI product launches from Hacker News & TechCrunch AI RSS,
 * matches them to startup sectors, and updates src/data/launches.json.
 *
 * Optional env vars (GitHub Secrets) for AI-authored satire:
 *   - GEMINI_API_KEY  (uses gemini-2.5-flash)
 *   - OPENAI_API_KEY  (uses gpt-4o-mini)
 *
 * Without any API key, falls back to the built-in satirical copy synthesizer
 * using the real fetched news titles & URLs.
 *
 * Usage:
 *   node scripts/refresh-launches.mjs
 *   node scripts/refresh-launches.mjs --dry-run
 */

import fs from 'node:fs/promises'
import path from 'node:path'

const DRY_RUN = process.argv.includes('--dry-run')
const DATA_PATH = path.join(import.meta.dirname, '..', 'src', 'data', 'launches.json')

const COMPANY_MATCHERS = [
  { company: 'Anthropic', regex: /\b(anthropic|claude)\b/i },
  { company: 'OpenAI', regex: /\b(openai|chatgpt|sora|codex)\b/i },
  { company: 'Google', regex: /\b(google|gemini|deepmind|notebooklm)\b/i },
  { company: 'Apple', regex: /\b(apple intelligence|siri|apple)\b/i },
  { company: 'Meta', regex: /\b(meta ai|llama\s?\d?|meta)\b/i },
  { company: 'Microsoft', regex: /\b(microsoft|copilot)\b/i },
  { company: 'xAI', regex: /\b(xai|grok)\b/i },
  { company: 'Perplexity', regex: /\b(perplexity)\b/i },
]

const LAUNCH_VERBS =
  /\b(launch|launches|launched|release|releases|released|introduc|announc|ships|shipped|unveil|rolls out|rolling out|drops|debuts|new\s+(feature|model|agent|tool|app))\b/i

const SECTOR_RULES = [
  { regex: /\b(widget|ios|android|phone|mobile|home screen)\b/i, sector: 'Mobile & Home-Screen AI' },
  { regex: /\b(browser|agent|autonomous|workflow|computer use|operator|skydive)\b/i, sector: 'Autonomous Agents & Workflows' },
  { regex: /\b(code|coding|developer|ide|cli|repo|git|debug)\b/i, sector: 'AI Coding & DevTools' },
  { regex: /\b(email|gmail|calendar|workspace|docs|meeting|slack)\b/i, sector: 'Inbox & Workspace Assistants' },
  { regex: /\b(video|image|design|figma|canvas|creative|photo)\b/i, sector: 'AI Design & Video Tools' },
  { regex: /\b(voice|audio|speech|podcast|music|call)\b/i, sector: 'AI Voice & Audio Tools' },
  { regex: /\b(search|shopping|commerce|research|deep research)\b/i, sector: 'AI Search & Research' },
  { regex: /\b(excel|spreadsheet|finance|tax|legal|health|medical)\b/i, sector: 'Vertical SaaS & Copilots' },
  { regex: /\b(memory|notes|knowledge|rag|pdf|document)\b/i, sector: 'Personal Notes & RAG Tools' },
]

const NAME_PREFIXES = ['Hyper', 'Auto', 'Omni', 'Prompt', 'Flow', 'Agent', 'Nova', 'Synth', 'Pulse', 'Cortex', 'Pilot', 'Clarify']
const NAME_SUFFIXES = ['ly.ai', 'OS', 'Pilot', 'Mind', 'HQ', 'Forge', 'Stack', 'Genie', 'Labs', 'Flow']
const BATCHES = ['YC W25', 'YC S24', 'YC W24', 'Seed', 'Series A', 'Pre-Seed']
const STATUSES = ['COPING ON X', 'PIVOTING TO B2B', 'VAPORIZED', 'OPEN-SOURCING']

const COPE_TEMPLATES = {
  'COPING ON X': [
    'Actually, this release validates our entire category! Distribution & taste win long-term. Thread (1/17) 🧵',
    'Foundation labs only solve the 80% generic case. We own the deeply nuanced 20% who want custom themes.',
  ],
  'PIVOTING TO B2B': [
    'We were never a wrapper. Today we are proud to unveil our Sovereign Defense & Regulated Enterprise platform.',
    'Excited to partner with the big labs by pivoting into an enterprise observability dashboard for this exact feature!',
  ],
  VAPORIZED: [
    'Domain now redirects directly to a 3,000-word Substack post titled "Lessons from Building in Public".',
    'Founder LinkedIn headline updated to: "Ex-Founder | Angel | Exploring what’s next".',
  ],
  'OPEN-SOURCING': [
    'We have always believed in open innovation, which is why we are open-sourcing our repo and moving to Lisbon.',
  ],
}

function hashString(input) {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}

function decodeXmlEntities(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#8217;/g, '’')
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

async function fetchHackerNewsCandidates() {
  const sinceSeconds = Math.floor(Date.now() / 1000) - 48 * 3600
  const queries = ['OpenAI', 'Anthropic Claude', 'Google Gemini', 'Meta Llama', 'Perplexity']
  const items = []

  for (const q of queries) {
    const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(q)}&tags=story&numericFilters=created_at_i>${sinceSeconds},points>35&hitsPerPage=8`
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'killed-today-bot/1.0' } })
      if (!res.ok) continue
      const json = await res.json()
      for (const hit of json.hits ?? []) {
        if (!hit.title) continue
        items.push({
          title: hit.title.trim(),
          summary: hit.title.trim(),
          url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
          points: hit.points ?? 0,
          source: 'Hacker News',
        })
      }
    } catch (err) {
      console.warn(`[HN] Failed query "${q}":`, err.message)
    }
  }
  return items
}

async function fetchTechCrunchCandidates() {
  const url = 'https://techcrunch.com/category/artificial-intelligence/feed/'
  const items = []
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'killed-today-bot/1.0' } })
    if (!res.ok) return items
    const xml = await res.text()
    const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g)
    for (const m of itemMatches) {
      const block = m[1]
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/)
      const descMatch = block.match(/<description>([\s\S]*?)<\/description>/)
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/)
      if (!titleMatch) continue
      const title = decodeXmlEntities(titleMatch[1])
      const summary = descMatch ? decodeXmlEntities(descMatch[1]).slice(0, 220) : title
      items.push({
        title,
        summary,
        url: linkMatch ? decodeXmlEntities(linkMatch[1]) : '',
        points: 100,
        source: 'TechCrunch AI',
      })
    }
  } catch (err) {
    console.warn('[TechCrunch] Fetch failed:', err.message)
  }
  return items
}

function classifyCandidate(item) {
  const text = `${item.title} ${item.summary}`
  const matchedCompany = COMPANY_MATCHERS.find((m) => m.regex.test(item.title))
  if (!matchedCompany) return null
  if (!LAUNCH_VERBS.test(item.title)) return null
  if (/\b(in 202[789]|in 203\d|reportedly plans to|rumored to)\b/i.test(item.title)) return null

  const matchedSector = SECTOR_RULES.find((r) => r.regex.test(text))
  const sector = matchedSector ? matchedSector.sector : 'AI Wrapper & Workflow Tools'

  return {
    ...item,
    company: matchedCompany.company,
    sector,
  }
}

function synthesizeLaunchFallback(candidate) {
  const seed = hashString(`${candidate.company}-${candidate.title}`)
  const startupsKilled = 120 + (seed % 460)
  const vcBurnedMillions = Math.round((startupsKilled * (2.1 + (seed % 25) / 10)) / 5) * 5
  const survivalRatePct = Number((1.8 + (seed % 70) / 10).toFixed(1))
  const panicPivots = Math.max(24, Math.round(startupsKilled * 0.29))
  const defconLevel =
    startupsKilled >= 420
      ? 'EXTINCTION'
      : startupsKilled >= 280
        ? 'CRITICAL'
        : startupsKilled >= 180
          ? 'SEVERE'
          : 'ELEVATED'

  const rawProduct = candidate.title
    .replace(/^.*?\b(launches|releases|introduces|announces|unveils|ships|debuts|rolls out)\b\s*/i, '')
    .split(/[:,—–-]/)[0]
    .trim()
    .slice(0, 44)

  const looksBad =
    rawProduct.length < 4 ||
    /^(in|on|at|to|for|with|a new|an|the|its)\b/i.test(rawProduct) ||
    /^\d{4}$/.test(rawProduct)

  const productName = looksBad
    ? candidate.title.slice(0, 44).trim()
    : rawProduct

  const casualties = [0, 1, 2].map((idx) => {
    const sub = hashString(`${seed}-${idx}-${candidate.sector}`)
    const name = `${NAME_PREFIXES[sub % NAME_PREFIXES.length]}${NAME_SUFFIXES[(sub >> 3) % NAME_SUFFIXES.length]}`
    const domain = name.toLowerCase().replace(/[^a-z0-9.]/g, '') + (name.includes('.') ? '' : '.ai')
    const status = STATUSES[(sub + idx) % STATUSES.length]
    const quotes = COPE_TEMPLATES[status]
    return {
      id: `auto-${seed}-${idx}`,
      name,
      domain,
      batch: BATCHES[sub % BATCHES.length],
      raisedMillions: Number((1.5 + (sub % 220) / 10).toFixed(1)),
      originalPitch: `AI-native ${candidate.sector.toLowerCase()} startup built on foundation APIs.`,
      status,
      founderQuote: quotes[sub % quotes.length],
      timeToCope: `${4 + (sub % 35)}m ${10 + (sub % 49)}s`,
    }
  })

  const dateTag = new Date().toISOString().slice(0, 10)
  return {
    id: `${slugify(candidate.company + '-' + productName)}-${dateTag}`,
    company: candidate.company,
    productName,
    sector: candidate.sector,
    timeBucket: 'today',
    timestampLabel: `TODAY • LIVE FEED (${candidate.source.toUpperCase()})`,
    headline: `${candidate.title}; ${startupsKilled} ${candidate.sector.toLowerCase()} startups enter immediate crisis mode`,
    officialPitch: candidate.summary,
    whatFoundersHeard: `Your entire ${candidate.sector.toLowerCase()} roadmap just became a native feature inside ${candidate.company}.`,
    startupsKilled,
    vcBurnedMillions,
    survivalRatePct,
    panicPivots,
    defconLevel,
    respectsCount: 40 + (seed % 260),
    casualties,
  }
}

async function enhanceWithLLM(candidates) {
  const geminiKey = process.env.GEMINI_API_KEY
  const openaiKey = process.env.OPENAI_API_KEY
  if (!geminiKey && !openaiKey) return null

  const prompt = `You are the editor of "KILLED TODAY", a witty, satirical financial-broadsheet website tracking Big-AI product launches and how many startups in the same sector got "vaporized" today.

Convert these real recent AI launch news items into a JSON array of launch objects matching this exact TypeScript schema:
[{
  "id": "kebab-case-unique-id",
  "company": "Anthropic" | "OpenAI" | "Google" | "Apple" | "Meta" | "Microsoft" | "xAI" | "Perplexity",
  "productName": "short punchy feature name",
  "sector": "affected startup sector",
  "timeBucket": "today",
  "timestampLabel": "TODAY • DAILY WIRE",
  "headline": "funny broadsheet headline mentioning casualty count",
  "officialPitch": "clean 1-sentence summary of what actually launched",
  "whatFoundersHeard": "savage 1-sentence translation for startup founders",
  "startupsKilled": number (100-700),
  "vcBurnedMillions": number (200-3500),
  "survivalRatePct": number (1.5-9.5),
  "panicPivots": number (30-200),
  "defconLevel": "EXTINCTION" | "CRITICAL" | "SEVERE" | "ELEVATED",
  "respectsCount": number (100-900),
  "casualties": [
    {
      "id": "unique-id",
      "name": "Fictional startup name (never real companies)",
      "domain": "fictional.ai",
      "batch": "YC W25" | "Series A" | "Seed" | "Pre-Seed",
      "raisedMillions": number,
      "originalPitch": "1-sentence startup pitch",
      "status": "VAPORIZED" | "COPING ON X" | "PIVOTING TO B2B" | "OPEN-SOURCING" | "ACQUI-HIRED ($0)",
      "founderQuote": "funny post-launch panic quote",
      "timeToCope": "e.g. 7m 14s"
    }
  ]
}]

Rules:
- Return ONLY valid JSON array (no markdown fences).
- Create 2-3 fictional casualties per launch. Never defame real startups—use funny fictional names.

News items:
${JSON.stringify(candidates, null, 2)}`

  try {
    let rawText = ''
    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      )
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`)
      const json = await res.json()
      rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    } else if (openaiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.8,
        }),
      })
      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`)
      const json = await res.json()
      rawText = json.choices?.[0]?.message?.content ?? ''
    }

    const cleaned = rawText.replace(/^```json\s*|\s*```$/g, '').trim()
    const parsed = JSON.parse(cleaned)
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed
    }
  } catch (err) {
    console.warn('[LLM] Falling back to built-in synthesizer:', err.message)
  }
  return null
}

async function main() {
  const existingRaw = await fs.readFile(DATA_PATH, 'utf8')
  const existingData = JSON.parse(existingRaw)
  const existingLaunches = existingData.launches ?? []
  const existingIds = new Set(existingLaunches.map((l) => l.id))
  const existingTitles = new Set(existingLaunches.map((l) => l.productName.toLowerCase()))

  console.log('Fetching recent AI launch stories from Hacker News & TechCrunch AI...')
  const [hnItems, tcItems] = await Promise.all([
    fetchHackerNewsCandidates(),
    fetchTechCrunchCandidates(),
  ])

  const allCandidates = [...tcItems, ...hnItems]
    .map(classifyCandidate)
    .filter(Boolean)

  // Deduplicate by company+title and avoid already-stored products
  const seenKeys = new Set()
  const freshCandidates = []
  for (const c of allCandidates) {
    const key = `${c.company}:${c.title.toLowerCase().slice(0, 40)}`
    if (seenKeys.has(key)) continue
    seenKeys.add(key)
    if (existingTitles.has(c.title.toLowerCase())) continue
    freshCandidates.push(c)
    if (freshCandidates.length >= 3) break
  }

  console.log(`Found ${freshCandidates.length} fresh launch candidate(s).`)
  if (freshCandidates.length === 0) {
    console.log('No brand-new Big-AI launches detected in the last 48h. Keeping current edition.')
    return
  }

  const llmLaunches = await enhanceWithLLM(freshCandidates)
  const newLaunches = (llmLaunches ?? freshCandidates.map(synthesizeLaunchFallback)).filter(
    (l) => !existingIds.has(l.id)
  )

  if (newLaunches.length === 0) {
    console.log('All generated launches already exist in launches.json.')
    return
  }

  // Age previous launches cleanly
  const agedExisting = existingLaunches.map((l) => {
    if (l.timeBucket === 'today') {
      return {
        ...l,
        timeBucket: 'yesterday',
        timestampLabel: l.timestampLabel.replace(/^TODAY/i, 'YESTERDAY'),
      }
    }
    if (l.timeBucket === 'yesterday') {
      return {
        ...l,
        timeBucket: 'this-week',
        timestampLabel: l.timestampLabel.replace(/^YESTERDAY/i, 'THIS WEEK'),
      }
    }
    return l
  })

  const mergedLaunches = [...newLaunches, ...agedExisting].slice(0, 16)
  const freshTicker = newLaunches.map(
    (l) =>
      `BREAKING: ${l.company} ships ${l.productName} → ${l.startupsKilled} ${l.sector.toLowerCase()} startups enter immediate crisis mode`
  )
  const mergedTicker = [...freshTicker, ...(existingData.tickerHeadlines ?? [])].slice(0, 8)

  const updatedData = {
    lastUpdated: new Date().toISOString(),
    tickerHeadlines: mergedTicker,
    launches: mergedLaunches,
  }

  if (DRY_RUN) {
    console.log('[DRY RUN] Would add launches:')
    for (const l of newLaunches) {
      console.log(`  - [${l.company}] ${l.productName} (${l.sector}) -> ${l.startupsKilled} killed`)
    }
    return
  }

  await fs.writeFile(DATA_PATH, JSON.stringify(updatedData, null, 2) + '\n', 'utf8')
  console.log(`Updated ${DATA_PATH} with ${newLaunches.length} new launch(es).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
