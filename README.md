# KILLED TODAY †

> **The Daily Big-AI Startup Casualty Index** — tracking everyday launches from major AI labs and counting how many startups in the same sector got vaporized before lunch.

**Live Demo:** [https://killed-today-rust.vercel.app](https://killed-today-rust.vercel.app)

Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4** in a satirical financial-broadsheet aesthetic.

---

## Features

- **Live Casualty Wire & Daily Scoreboard** — Scrolling breaking-news ticker and live scoreboard showing *Startups Killed Today*, *VC Incinerated*, *Panic Pivots*, and *Avg. Time to Cope*.
- **Daily Launch Dispatches** — Pre-loaded with satirical coverage of releases like **Anthropic Claude Phone Widgets**, **OpenAI Skydive**, **Google Gemini Agent**, **Microsoft Copilot Excel Architect**, **Apple Siri Memory Canvas**, **Meta Llama Studio Voice**, **xAI Grok Slide Deck**, and **Perplexity Deep Shopper Pro**.
  - Compares **"The Keynote Pitch"** vs. **"What Founders Heard"**.
  - Highlights affected sector startups with funding raised, YC batch, rubber-stamp status (`VAPORIZED`, `COPING ON X`, `PIVOTING TO B2B`, `OPEN-SOURCING`, `ACQUI-HIRED ($0)`), and post-launch panic quotes.
  - Supports **Press F** respects (persisted in `localStorage`) and **Copy Obituary**.
- **Full Sector Autopsy Modal & Permalinks** — Inspect every casualty in a modal or open statically generated obituary routes at `/launch/[id]` (e.g., `/launch/claude-phone-widgets`).
- **"Detonate a New Launch" Simulator** — Pick any Big AI lab, name a new feature and sector (or use one-click presets), and generate instant casualties that append straight to Today's front page and update the live totals.
- **"Am I Next?" Startup Survival Checker** — Backed by `POST /api/survival`, evaluates any one-line startup pitch and returns survival odds, likely killer lab, days until Sherlocked, diagnosis, and a recommended emergency pivot.
- **Hardest-Hit Sectors Chart & Multi-Facet Filtering** — Click sector bars to filter dispatches alongside time tabs (*Today / Yesterday / All*), AI lab chips, search, and sorting (*Latest Drop / Most Killed / Most VC Burned*).

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, SSG via `generateStaticParams`, Route Handlers)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + `next/font/google` (`Instrument Serif`, `Plus Jakarta Sans`, `JetBrains Mono`)
- **Icons:** `lucide-react`

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Next.js development server |
| `npm run build` | Build the production bundle and prerender `/launch/[id]` routes |
| `npm run start` | Serve the production build |
| `npm run lint` | Run Next.js ESLint checks |

---

## Project Structure

```text
src/
├── app/
│   ├── api/survival/route.ts    # POST /api/survival endpoint for survival odds
│   ├── launch/[id]/page.tsx     # Statically generated obituary permalinks
│   ├── globals.css              # Broadsheet theme tokens & animations
│   ├── icon.svg                 # App favicon
│   ├── layout.tsx               # Root layout & Google Fonts setup
│   └── page.tsx                 # Server-rendered front page
├── components/
│   ├── AutopsyModal.tsx         # Full sector autopsy modal
│   ├── KilledTodayApp.tsx       # Interactive client shell, filters, persistence
│   ├── LaunchCard.tsx           # Individual launch casualty dispatch card
│   ├── Masthead.tsx             # Newspaper masthead & 4-up scoreboard
│   ├── SectorExtinctionChart.tsx# Interactive sector blast-radius bar chart
│   ├── SimulateLaunchModal.tsx  # "Detonate a New Launch" simulator
│   ├── SurvivalChecker.tsx      # "Am I Next?" pitch risk calculator
│   └── TickerBar.tsx            # Scrolling live casualty wire
├── data/
│   └── launches.ts              # Pre-seeded satirical launches & ticker items
├── utils/
│   └── satireEngine.ts          # Procedural launch simulator & survival scorer
└── types.ts                     # Shared TypeScript types
```

---

## Daily Auto-Refresh (GitHub Actions)

This repo includes [`.github/workflows/daily-refresh.yml`](./.github/workflows/daily-refresh.yml), which runs automatically every day at **14:00 UTC (9:00 AM EST)**—and can also be triggered manually anytime via **Actions → Daily Casualty Refresh → Run workflow**.

1. [`scripts/refresh-launches.mjs`](./scripts/refresh-launches.mjs) pulls recent Big-AI launch stories from Hacker News & TechCrunch AI RSS.
2. It updates [`src/data/launches.json`](./src/data/launches.json), shifts older items (`today` → `yesterday` → `this-week`), and verifies `npm run build`.
3. It commits and pushes to `main`, which automatically triggers a fresh Vercel production deployment.

**Optional AI-authored satire:** The workflow works out of the box with zero secrets. If you want LLM-written headlines and founder quotes instead of the built-in synthesizer, add either `GEMINI_API_KEY` or `OPENAI_API_KEY` under **GitHub Repo → Settings → Secrets and variables → Actions**.

You can also test a local dry run anytime:

```bash
node scripts/refresh-launches.mjs --dry-run
```

---

## License

[MIT](./LICENSE)
