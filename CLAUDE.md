# EquiParse Pro — Claude Code Instructions

## Project Overview
EquiParse Pro is a browser-based financial analysis application built as an AI class final project. It ingests 10-K PDFs and CSVs, extracts financial data, calculates key ratios, evaluates financial health, and exports results. The app calls the Anthropic API client-side for AI-powered analysis.

## Tech Stack
- **Framework:** React (to be scaffolded into Next.js for deployment)
- **Styling:** Tailwind CSS
- **AI:** Anthropic API — claude-sonnet-4-20250514
- **Target deployment:** Vercel
- **PDF parsing:** PDF.js (client-side)

## Code Style & Conventions
- Use TypeScript where possible
- Functional components only — no class components
- Keep components small and single-purpose
- Name components in PascalCase, files in kebab-case
- Use const by default, let only when reassignment is needed
- Prefer explicit return types on functions
- No inline styles — Tailwind classes only

## Design System
Match the Legacy Capital Advisors dark theme for consistency:
- Background: #141824
- Cards: #1f2537
- Borders: #2e3440
- Primary text: #e8eaf0
- Muted text: #8b93a8
- Accent / healthy green: #4a7c2f
- Success green (badges): #86efac on #1a2d1a
- Warning: amber tones
- Danger / unhealthy: red tones

## Key Features (do not remove or break)
1. PDF and CSV upload + parsing
2. Financial ratio extraction and calculation
3. AI-powered health score and analysis via Anthropic API
4. Results dashboard with Red/Yellow/Green status indicators
5. CSV export of results

## Anthropic API Usage
- Model: claude-sonnet-4-20250514
- Max tokens: 1000
- API key must NEVER be hardcoded — use environment variable ANTHROPIC_API_KEY
- In Next.js, API calls to Anthropic must go through a server-side route (/api/analyze) — never call Anthropic directly from client components

## File Structure (target)
equiparse-pro/
├── app/
│   ├── page.tsx
│   ├── results/page.tsx
│   └── api/
│       ├── analyze/route.ts
│       └── parse/route.ts
├── components/
├── lib/
│   ├── ratios.ts
│   └── parser.ts
├── public/
├── .env.local
└── CLAUDE.md

## Environment Variables
ANTHROPIC_API_KEY=

## Do Not Touch
- Do not modify ratio calculation logic without explicit instruction
- Do not change the health scoring thresholds without explicit instruction
- Do not add authentication — this is a single-user academic project

## Common Tasks
- "Add a new ratio" → add to lib/ratios.ts, add a RatioCard in the dashboard
- "Fix parsing issue" → check lib/parser.ts and the /api/parse route
- "Update the UI" → components live in /components, follow the design system above
- "Deploy" → push to GitHub, connect to Vercel, add ANTHROPIC_API_KEY in Vercel environment variables

## Notes
- The project previously hit transpiler size limits as an artifact — keep bundle size in mind
- This is an academic project; prioritize clarity and readability over optimization
- When in doubt, match the patterns established in the Legacy Capital Advisors app
