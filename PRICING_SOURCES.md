# Pricing Sources

All model prices used by the deterministic cost engine are stored in [src/lib/models.ts](./src/lib/models.ts) in USD per 1,000,000 tokens (`inputPer1M`, `outputPer1M`, `cacheReadPer1M`) plus `batchDiscount`.

**Last verified:** `2026-12-17`

| Provider | Model (`modelId`) | Tier | Input / 1M | Output / 1M | Cache Read / 1M | Batch Discount | Official Source |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | :--- |
| **OpenAI** | GPT-4o (`gpt-4o`) | flagship | $2.50 | $10.00 | $1.25 | 50% | [openai.com/api/pricing](https://openai.com/api/pricing/) |
| **OpenAI** | GPT-4o mini (`gpt-4o-mini`) | mid-tier | $0.15 | $0.60 | $0.075 | 50% | [openai.com/api/pricing](https://openai.com/api/pricing/) |
| **OpenAI** | GPT-4.1 nano (`gpt-4.1-nano`) | smallest | $0.10 | $0.40 | $0.025 | 50% | [openai.com/api/pricing](https://openai.com/api/pricing/) |
| **Anthropic** | Claude 3.7 Sonnet (`claude-3-7-sonnet`) | flagship | $3.00 | $15.00 | $0.30 | 50% | [anthropic.com/pricing](https://www.anthropic.com/pricing) |
| **Anthropic** | Claude 3.5 Sonnet (`claude-3-5-sonnet`) | mid-tier | $3.00 | $15.00 | $0.30 | 50% | [anthropic.com/pricing](https://www.anthropic.com/pricing) |
| **Anthropic** | Claude 3.5 Haiku (`claude-3-5-haiku`) | smallest | $0.80 | $4.00 | $0.08 | 50% | [anthropic.com/pricing](https://www.anthropic.com/pricing) |
| **Google** | Gemini 2.5 Pro (`gemini-2.5-pro`) | flagship | $1.25 | $10.00 | $0.3125 | 50% | [ai.google.dev/gemini-api/docs/pricing](https://ai.google.dev/gemini-api/docs/pricing) |
| **Google** | Gemini 2.5 Flash (`gemini-2.5-flash`) | mid-tier | $0.15 | $0.60 | $0.0375 | 50% | [ai.google.dev/gemini-api/docs/pricing](https://ai.google.dev/gemini-api/docs/pricing) |
| **Google** | Gemini 2.0 Flash-Lite (`gemini-2.0-flash-lite`) | smallest | $0.075 | $0.30 | N/A | 50% | [ai.google.dev/gemini-api/docs/pricing](https://ai.google.dev/gemini-api/docs/pricing) |
| **Mistral** | Mistral Large (`mistral-large-latest`) | flagship | $2.00 | $6.00 | N/A | 50% | [mistral.ai/pricing](https://mistral.ai/pricing/) |
| **Mistral** | Mistral Medium (`mistral-medium-latest`) | mid-tier | $0.40 | $2.00 | N/A | 50% | [mistral.ai/pricing](https://mistral.ai/pricing/) |
| **Mistral** | Mistral Small (`mistral-small-latest`) | smallest | $0.10 | $0.30 | N/A | 50% | [mistral.ai/pricing](https://mistral.ai/pricing/) |
| **DeepSeek** | DeepSeek R1 (`deepseek-reasoner`) | flagship | $0.55 | $2.19 | $0.14 | 0% | [api-docs.deepseek.com/quick_start/pricing](https://api-docs.deepseek.com/quick_start/pricing) |
| **DeepSeek** | DeepSeek V3 (`deepseek-chat`) | mid-tier | $0.27 | $1.10 | $0.07 | 0% | [api-docs.deepseek.com/quick_start/pricing](https://api-docs.deepseek.com/quick_start/pricing) |
| **DeepSeek** | DeepSeek V3 Off-peak (`deepseek-chat-lite`) | smallest | $0.135 | $0.55 | $0.035 | 0% | [api-docs.deepseek.com/quick_start/pricing](https://api-docs.deepseek.com/quick_start/pricing) |
| **Groq** | Llama 3.3 70B (`llama-3.3-70b-versatile`) | flagship | $0.59 | $0.79 | N/A | 50% | [groq.com/pricing](https://groq.com/pricing/) |
| **Groq** | Llama 3.1 8B (`llama-3.1-8b-instant`) | mid-tier | $0.05 | $0.08 | N/A | 50% | [groq.com/pricing](https://groq.com/pricing/) |
| **Groq** | Gemma 2 9B (`gemma2-9b-it`) | smallest | $0.20 | $0.20 | N/A | 50% | [groq.com/pricing](https://groq.com/pricing/) |

## Verification & Modeling Notes (`checked 2026-12-17`)

- **OpenAI:** Verified standard `gpt-4o` ($2.50 / $10.00, cached $1.25) and `gpt-4o-mini` ($0.15 / $0.60, cached $0.075). `gpt-4.1-nano` is modeled at $0.10 / $0.40 with $0.025 cache read (75% cache discount; some aggregators display this rounded to $0.03).
- **Anthropic:** `claude-3-7-sonnet` and `claude-3-5-sonnet` share the $3.00 / $15.00 standard rate with 90% cache-read discount ($0.30/1M) and 50% Message Batches discount. `claude-3-5-haiku` uses the published $0.80 / $4.00 base rate ($0.08/1M cache read). Note that cache-write surcharges (1.25x) are not charged in the steady-state repeated-prefix calculation, which assumes high cache hit reuse.
- **Google Gemini:** `gemini-2.5-pro` uses the ≤ 200k prompt-length tier ($1.25 / $10.00, 75% cached read discount at $0.3125/1M); prompts > 200k tokens carry higher rates on Google AI Studio. Newer Gemini 2.5 Flash-Lite / 3.x milestones have since shipped on Google's pricing page, while the catalog preserves the pinned `gemini-2.5-flash` and `gemini-2.0-flash-lite` baseline prices.
- **Mistral & DeepSeek:** Official pricing has evolved across newer Mistral Large / DeepSeek releases (e.g., Mistral Large 4 at $0.70 / $2.10 and updated DeepSeek V3.x / Reasoner unified pricing). The table above reflects the exact pinned rates in `src/lib/models.ts` as originally modeled, and DeepSeek's off-peak 50% discount window (`deepseek-chat-lite`) is modeled as a separate catalog entry rather than a batch API (`batchDiscount: 0`).
- **Groq:** Standard Groq LPU token pricing matches $0.59 / $0.79 for `llama-3.3-70b-versatile` and $0.05 / $0.08 for `llama-3.1-8b-instant`. Prompt caching is conservatively disabled (`cacheReadPer1M: null`) across Groq entries in `models.ts`.
