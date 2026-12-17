# LLM Intake Prompt & Schema

## System Prompt
Used in [src/app/api/intake/route.ts](./src/app/api/intake/route.ts) with `gpt-4o-mini`, `temperature: 0.1`, `max_tokens: 900`, and `response_format: { type: "json_object" }`:

> You extract LLM API workloads from plain-English descriptions into strict JSON.
> Return ONLY a JSON object matching this exact structure: `{ lines: [...], notes: "1-sentence summary of assumptions made" }`
> Valid `modelId`s: injected dynamically from `MODELS` in `src/lib/models.ts`.
> If the user mentions `"GPT-4"` or `"GPT-4-class"`, use `"gpt-4o"`. If they mention `"nightly"` or `"offline"`, set `batchableShare` to `0.8` or `1.0`. If they mention `"long system prompt"`, set `repeatedPrefixShare` to `0.6`. Include any estimated fields in `inferredFields`.

## Output Schema (`IntakeResponseSchema`)
Validated with Zod in [src/lib/schema.ts](./src/lib/schema.ts):
- `lines`: array (`1–10` items) of `{ id, name, provider, modelId, requestsPerMonth, avgInputTokens, avgOutputTokens, taskType, qualityRequirement, repeatedPrefixShare (0..1), batchableShare (0..1), inferredFields[] }`
- `notes`: optional 1-sentence summary of assumptions.

## Why It's Designed This Way
- **Injecting exact `modelId` slugs from `MODELS`:** Generating the valid ID list directly from `MODELS` prevents hallucinated slugs like `gpt-4-turbo-preview` or `claude-sonnet-latest` that would throw during cost analysis.
- **Explicit `inferredFields` array:** Forces the LLM to surface every parameter it estimated (e.g., token counts when a user only mentions `"40k chats/month"`) so the UI can show an amber review banner before calculation.
- **Strict Zod boundary + fallback:** If the LLM outputs malformed JSON, out-of-range numbers, or times out after 12 seconds, the endpoint returns a structured error (`422` / `502` / `503` / `429`) and the UI seamlessly falls back to manual editing.

## What Didn't Work
- Allowing natural-language percentage outputs (`0–100` alongside `0–1`) causes ambiguous scaling between `0.5` (50%) and `50` (5,000%). Locking `repeatedPrefixShare` and `batchableShare` to `0..1` floats in both the prompt instructions and Zod schema eliminated percentage-scale mismatches.
- Similarly, free-form model names fail strict catalog lookups in `getModelById()`, so mapping colloquial mentions (`"GPT-4"` → `"gpt-4o"`) directly in the prompt plus listing every canonical `id` prevents unknown-model failures.
