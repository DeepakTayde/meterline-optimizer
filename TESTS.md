# Automated Tests

Run all tests locally with:
```bash
npm test
```

The test suite runs with Vitest (`17` tests across `3` test files) and executes automatically in GitHub Actions CI on every push and pull request to `main`.

## 1. Cost Engine, Catalog & Schema (`src/lib/costEngine.test.ts` — 10 tests)

1. **Schema defaults & validation:** Verifies `WorkloadLineSchema` applies `"Untitled workload"` when `name` is omitted and accepts valid lines.
2. **Invalid input rejection:** Verifies `WorkloadLineSchema` and `IntakeResponseSchema` reject out-of-range shares (`> 1.0`), non-positive `requestsPerMonth`, and empty `lines` arrays.
3. **Model catalog completeness:** Verifies `MODELS` contains 18 models spanning 6 providers (`OpenAI`, `Anthropic`, `Google`, `Mistral`, `DeepSeek`, `Groq`) with 3 tiers each.
4. **Model lookup guard:** Verifies `getModelById` resolves known models and throws on unknown `modelId`.
5. **Baseline monthly cost calculation:** Verifies exact input + output per-million token math (`calcRawMonthlyCost`) for `gpt-4o`.
6. **Zero double-counting (waterfall invariant):** Proves the sum of all 5 levers (`downgrade + caching + batch + routing + committed`) equals `totalMonthly` savings (`$7,318.56/mo` on the `$7,500/mo` baseline) and never exceeds baseline cost.
7. **Frontier quality constraint:** Ensures `must_stay_frontier` only recommends Tier 3 models (`deepseek-reasoner` for `code_generation` when frontier is required).
8. **Unsupported caching & cheapest-model routing guards:** Ensures caching savings are `$0` when `cacheReadPer1M` is `null` and routing savings are `$0` when already on the cheapest Tier 1 model (`llama-3.1-8b-instant`).
9. **Unsupported batch pricing guard:** Ensures batch savings are `$0` when `batchDiscount === 0` (DeepSeek).
10. **CTA mode thresholds:** Verifies `analyzeWorkload` sets `"meterline_high_value"` (`>= $1,000/mo` saved), `"standard"` (`$50–$999.99/mo`), and `"already_efficient"` (`< $50/mo`).

## 2. AI Intake Route (`src/app/api/intake/route.test.ts` — 2 tests)

1. **Per-IP 3-use limit:** Verifies the first 3 requests from an IP succeed (`200`), the 4th returns `429` with a `Retry-After` header, and a separate IP retains its own quota.
2. **Missing/placeholder API key guard:** Verifies `OPENAI_API_KEY` unset or `sk-...` returns `503` without calling OpenAI.

## 3. Reports & Lead Capture Route (`src/app/api/reports/route.test.ts` — 5 tests)

1. **Rate limit enforcement:** Verifies `429` is returned when `checkIpRateLimit` blocks the request.
2. **Payload & model validation:** Verifies invalid email addresses and unknown `modelId` values return `400`.
3. **Server-side calculation, persistence & email:** Verifies `POST /api/reports` computes `summary` server-side, inserts into Supabase `reports`, dispatches via Resend, and returns `201` with `reportUrl`.
4. **Non-blocking email failure:** Verifies `201` and `reportUrl` are still returned (`emailSent: false`) if Resend rejects delivery (e.g., sandbox restriction).
5. **Database failure handling:** Verifies `500` is returned cleanly if Supabase insert fails.
