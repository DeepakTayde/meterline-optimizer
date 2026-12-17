# Architecture

## System Diagram
```mermaid
flowchart LR
  U[Visitor Browser] -->|Plain English| API1[POST /api/intake]
  API1 -->|3 req/24h per IP + Daily cap| LLM[OpenAI gpt-4o-mini JSON]
  LLM -->|Zod validation| U
  U -->|Review & Edit| ENG[Deterministic Cost Engine]
  ENG -->|Instant Results| U
  U -->|Email + Lead Info| API2[POST /api/reports]
  API2 -->|Re-compute & Save| DB[(Supabase Postgres)]
  API2 -->|Send Report Link| MAIL[Resend Email]
  U -->|Share URL| PUB[GET /report/:id + OG Image]
  PUB -->|Non-PII Select| DB
```

## Data Flow

1. User enters plain English or fills the manual workload form (persisted in `localStorage` via `useSyncExternalStore`).
2. `POST /api/intake` validates input length (1–1,500 chars), checks the IP rate limit (`3` requests per 24h) and daily global cap (`500` calls/day), calls `gpt-4o-mini` with `json_object` mode, and validates the response with `IntakeResponseSchema`. On any failure or 12s timeout, the UI falls back cleanly to the manual form.
3. User reviews/edits any AI-inferred fields and clicks **Calculate Savings**, running `analyzeWorkload()` deterministically in the browser.
4. Submitting the lead form posts to `POST /api/reports`, which re-runs `analyzeWorkload()` server-side (preventing client tampering), inserts the row into `public.reports` on Supabase, and emails the `/report/[id]` link via Resend.
5. `/report/[id]` uses `<Suspense>` streaming (compatible with Next.js 16 `cacheComponents`) and fetches only `id`, `summary`, `total_annual_savings`, and `created_at`—never fetching `email` or `company_name`—and `/report/[id]/opengraph-image` dynamically renders a `1200×630` Open Graph PNG via `next/og`.

## Stack Choice

* **Next.js 16 (App Router) + TypeScript + Tailwind CSS v4:** Unified frontend, serverless API routes (keeping all API keys server-only), and native `opengraph-image.tsx` generation in one deployment.
* **Zod + Vitest:** Strict runtime schema validation for LLM output and fast unit tests in GitHub Actions CI.
* **Supabase + Resend + Vercel:** Free-tier production infrastructure with Row Level Security enabled and zero server maintenance.

## Bounding LLM Cost & Latency

* Model locked to `gpt-4o-mini` with `max_tokens: 900` and `temperature: 0.1`.
* `1,500`-character input cap and `12`-second `AbortController` timeout.
* `3` requests per 24 hours per IP (`INTAKE_MAX_USES_PER_IP = 3`), `500` calls/day global cap (`DAILY_LLM_CALL_CAP = 500`), and a hard spend limit in the OpenAI billing dashboard.

## Scaling to 10,000 Reports/Day

* Replace the in-memory `Map` rate limiter with Upstash Redis (sliding window shared across all serverless instances).
* Cache identical `/api/intake` prompts by SHA-256 hash in Redis to cut LLM spend by ~30–40%.
* Move Resend email dispatch to a background queue (e.g., QStash or Inngest) so `/api/reports` responds in < 100ms.
* Add CDN caching (`s-maxage=86400`) on `/report/[id]` and its OG image since saved reports are immutable.
