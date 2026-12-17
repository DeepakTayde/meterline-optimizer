# Meterline LLM Cost Optimizer

A free, zero-login web app that helps engineering teams and founders calculate how much they are overpaying for frontier LLM APIs. Users describe their workload in plain English or via a structured form and get an instant, deterministic breakdown of savings across model downgrades, prompt caching, batch pricing, smart routing, and Meterline's 20% committed capacity discount.

**Live URL:** https://meterline-optimizer-opal.vercel.app/
**Demo Video:** https://drive.google.com/file/d/1lPrIaoKKv0VqKj5y9FqSQwNrBFveuXmv/view?usp=sharing

## Screenshots
![Plain-English Intake & Form](./screenshots/intake.png)
![Cost Breakdown & Lever Chart](./screenshots/results.png)
![Public Shareable Report](./screenshots/public-report.png)

## Quick Start

### 1. Install & Run Locally
```bash
git clone https://github.com/DeepakTayde/meterline-optimizer.git
cd meterline-optimizer
npm install
cp .env.example .env.local
npm run dev
```

### 2. Environment Variables

Create `.env.local` (already gitignored) with:

* `OPENAI_API_KEY`: Server-only key for plain-English intake (`gpt-4o-mini`)
* `SUPABASE_URL`: Supabase project URL
* `SUPABASE_SERVICE_ROLE_KEY`: Server-only service role key (bypasses RLS for server writes/reads)
* `RESEND_API_KEY`: Resend API key for transactional report emails
* `RESEND_FROM_EMAIL`: Verified sender address
* `NEXT_PUBLIC_APP_URL`: Deployed base URL (e.g., `https://your-app.vercel.app`)

Run [supabase/schema.sql](./supabase/schema.sql) in the Supabase SQL Editor to create `public.reports` with Row Level Security enabled.

### 3. Deploy

Push to GitHub and import into Vercel. Add the environment variables above in Vercel Project Settings (`NEXT_PUBLIC_APP_URL` set to your live Vercel URL) and redeploy.

## Decisions & Trade-offs

1. **Deterministic cost engine over LLM math:** LLMs hallucinate arithmetic and double-count discounts. We isolate the LLM strictly to plain-English JSON extraction and run all pricing math in pure TypeScript (`src/lib/costEngine.ts`).
2. **Sequential waterfall for savings levers:** Applying caching or batching to a model we recommend replacing would inflate savings. We apply Downgrade → Caching → Batch → Routing → Committed strictly in order.
3. **Server-side Supabase Service Role + RLS enabled:** Keeping RLS on with zero public policies prevents anyone from scraping lead emails, while `/report/[id]` explicitly selects only non-PII columns.
4. **Pure Tailwind CSS bars instead of Recharts/Chart.js:** Keeps the client bundle tiny so mobile Lighthouse Performance stays ≥ 85 and Accessibility ≥ 90.
5. **In-memory IP rate limiter + hard daily cap:** Zero external Redis dependency for the MVP (`3` AI intake requests per IP per 24h, `10` report saves/hr per IP, `500` LLM calls/day global cap), paired with a hard spend limit in the OpenAI billing dashboard.
```

### 2. Environment Variables

Create `.env.local` (already gitignored) with:

* `OPENAI_API_KEY`: Server-only key for plain-English intake (`gpt-4o-mini`)
* `SUPABASE_URL`: Supabase project URL
* `SUPABASE_SERVICE_ROLE_KEY`: Server-only service role key (bypasses RLS for server writes/reads)
* `RESEND_API_KEY`: Resend API key for transactional report emails
* `RESEND_FROM_EMAIL`: Verified sender address
* `NEXT_PUBLIC_APP_URL`: Deployed base URL (e.g., `https://your-app.vercel.app`)

Run [supabase/schema.sql](./supabase/schema.sql) in the Supabase SQL Editor to create `public.reports` with Row Level Security enabled.

### 3. Deploy

Push to GitHub and import into Vercel. Add the environment variables above in Vercel Project Settings (`NEXT_PUBLIC_APP_URL` set to your live Vercel URL) and redeploy.

## Decisions & Trade-offs

1. **Deterministic cost engine over LLM math:** LLMs hallucinate arithmetic and double-count discounts. We isolate the LLM strictly to plain-English JSON extraction and run all pricing math in pure TypeScript (`src/lib/costEngine.ts`).
2. **Sequential waterfall for savings levers:** Applying caching or batching to a model we recommend replacing would inflate savings. We apply Downgrade → Caching → Batch → Routing → Committed strictly in order.
3. **Server-side Supabase Service Role + RLS enabled:** Keeping RLS on with zero public policies prevents anyone from scraping lead emails, while `/report/[id]` explicitly selects only non-PII columns.
4. **Pure Tailwind CSS bars instead of Recharts/Chart.js:** Keeps the client bundle tiny so mobile Lighthouse Performance stays ≥ 85 and Accessibility ≥ 90.
5. **In-memory IP rate limiter + hard daily cap:** Zero external Redis dependency for the MVP (`3` AI intake requests per IP per 24h, `10` report saves/hr per IP, `500` LLM calls/day global cap), paired with a hard spend limit in the OpenAI billing dashboard.
