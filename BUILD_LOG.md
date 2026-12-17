# Build Log

## Day 1
**Date:** 2026-12-12
**Hours worked:** 0
**Shipped today:** Nothing shipped yet; project had not been started.
**Learned:** N/A — sprint began on Day 6.
**Stuck on:** Other commitments prior to starting the build sprint.
**Tomorrow:** Start project setup when sprint window opens.

## Day 2
**Date:** 2026-12-13
**Hours worked:** 0
**Shipped today:** Nothing shipped yet.
**Learned:** N/A.
**Stuck on:** Work had not kicked off yet.
**Tomorrow:** Begin scoping the cost engine and stack.

## Day 3
**Date:** 2026-12-14
**Hours worked:** 0
**Shipped today:** Nothing shipped yet.
**Learned:** N/A.
**Stuck on:** Work had not kicked off yet.
**Tomorrow:** Begin scoping the cost engine and stack.

## Day 4
**Date:** 2026-12-15
**Hours worked:** 0
**Shipped today:** Nothing shipped yet.
**Learned:** N/A.
**Stuck on:** Work had not kicked off yet.
**Tomorrow:** Execute full end-to-end build sprint on Day 6.

## Day 5
**Date:** 2026-12-16
**Hours worked:** 0
**Shipped today:** Nothing shipped yet (prep began right after midnight on `2026-12-17`).
**Learned:** N/A.
**Stuck on:** Waiting until sprint kickoff at 00:46 IST on `2026-12-17`.
**Tomorrow:** Scaffold Next.js app, build cost engine, wire Supabase + Resend + OpenAI intake, ship UI redesign, and deploy.

## Day 6
**Date:** 2026-12-17
**Hours worked:** 9
**Shipped today:**
- Scaffolded `meterline-optimizer` with Next.js 16, TypeScript, Tailwind CSS v4, Zod, `lucide-react`, `@supabase/supabase-js`, `resend`, and Vitest (`114f23a`).
- Implemented the 18-model catalog across 6 providers (`src/lib/models.ts`), Zod schemas (`src/lib/schema.ts`), and the deterministic 5-lever sequential waterfall engine (`src/lib/costEngine.ts`) with unit tests (`src/lib/costEngine.test.ts`).
- Configured GitHub Actions CI (`.github/workflows/ci.yml`), pushed to `DeepakTayde/meterline-optimizer`, and fixed CI typechecking by running `next typegen` before `tsc --noEmit` (`ef3f84f`).
- Added server-only Supabase client (`src/lib/supabase.ts`), IP + daily cap rate limiter (`src/lib/rateLimit.ts`), `POST /api/intake` (`62efa70`), and `POST /api/reports` with Supabase persistence and Resend email delivery (`bf827d9`).
- Provisioned the `meterline-optimizer` Supabase project (`ap-south-1`) and applied `public.reports` with Row Level Security enabled.
- Built `/`, `/report/[id]`, and `/report/[id]/opengraph-image` (`2eb874a`), then redesigned the full UI into a dark `#090B10` SaaS interface with reusable primitives (`Card`, `Button`, `FormControls`, `AiWorkloadAssistant`, `WorkloadCard`, `ResultsView`) (`654c3ca`).
- Tightened `/api/intake` to 3 uses per IP per 24 hours (`INTAKE_MAX_USES_PER_IP = 3`), added API route unit tests (17 total tests passing), and authored the engineering documentation suite.
**Learned:** Next.js 16 introduces two strict defaults—generated `LayoutProps<"/">` requires `next typegen` before `tsc --noEmit` in CI, and `cacheComponents: true` requires wrapping dynamic `params`/database reads on `/report/[id]` in `<Suspense>`. Also learned that React 19's `react-hooks/set-state-in-effect` ESLint rule favors `useSyncExternalStore` over `useEffect` for `localStorage` hydration.
**Stuck on:** Hit a `vitest@5.1.2` `ERESOLVE` conflict against `@types/node@^20` (solved by upgrading `@types/node@^22` to match Node v22), a Chrome extension hydration mismatch (`cz-shortcut-listen="true"`), and dark-mode background contrast on the initial starter CSS before the dark SaaS redesign.
**Tomorrow:** Fill in final Vercel URL, demo video link, and screenshots in `README.md`, then complete live production verification and outreach docs.
