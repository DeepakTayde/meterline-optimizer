# Model Tier Mapping

Meterline groups every model in [src/lib/models.ts](./src/lib/models.ts) into a 3-level task capability matrix (`QualityTier`: `1 | 2 | 3`) so the optimizer never recommends a model below the user's selected `qualityRequirement`.

## Quality Bar Mapping

| User Selection (`qualityRequirement`) | Minimum Required `QualityTier` | Intent |
| :--- | :---: | :--- |
| `must_stay_frontier` | **Tier 3** | Complex reasoning, high-stakes code synthesis, multi-step agentic workflows |
| `good_enough` | **Tier 2** | Production customer chat, RAG Q&A, summarization, standard automation |
| `cheapest_that_works` | **Tier 1** | High-volume classification, routing, tagging, simple extraction |

## Benchmark Basis & Public References

Tier assignments are calibrated against public capability benchmarks (checked `2026-12-17`):
- **LMSYS Chatbot Arena (LMArena):** Overall human-preference Elo for general chat and instruction following ([lmarena.ai](https://lmarena.ai/)).
- **Artificial Analysis Intelligence & Speed Index:** Cross-provider quality-vs-price frontier tracking across OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq ([artificialanalysis.ai](https://artificialanalysis.ai/)).
- **SWE-bench Verified:** Real-world software engineering capability for `code_generation` and `agentic_multistep` tasks ([swebench.com](https://www.swebench.com/)).

## Task-Specific Tier Matrix (`taskTiers`)

`src/lib/models.ts` uses three baseline profiles (`ALL_3`, `ALL_2`, `ALL_1`):

| Profile | `chat` | `classification_extraction` | `summarisation` | `code_generation` | `rag_qa` | `agentic_multistep` | Assigned Models |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`ALL_3` (Frontier)** | 3 | 3 | 3 | 3 | 3 | 3 | `gpt-4o`, `claude-3-7-sonnet`, `gemini-2.5-pro`, `mistral-large-latest`, `deepseek-reasoner` |
| **`ALL_2` (Mid-tier)** | 2 | **3** | 2 | 2 | 2 | 2 | `gpt-4o-mini`, `claude-3-5-sonnet`, `gemini-2.5-flash`, `mistral-medium-latest`, `deepseek-chat`, `llama-3.3-70b-versatile` |
| **`ALL_1` (Smallest)** | 1 | **2** | 1 | 1 | 1 | 1 | `gpt-4.1-nano`, `claude-3-5-haiku`, `gemini-2.0-flash-lite`, `mistral-small-latest`, `deepseek-chat-lite`, `llama-3.1-8b-instant`, `gemma2-9b-it` |

## Judgment Calls & Trade-offs

1. **Promoting `classification_extraction` by +1 Tier (`ALL_2 → 3`, `ALL_1 → 2`):** Structured classification, sentiment tagging, and JSON entity extraction saturate quickly on modern small/mid-tier models. Promoting mid-tier models to Tier 3 for classification allows even `"must_stay_frontier"` classification workloads to capture major cost reductions without measurable accuracy loss.
2. **Keeping `llama-3.3-70b-versatile` at `ALL_2` despite `tierLabel: "flagship"`:** Within Groq's hosted open-weight lineup, Llama 3.3 70B is the flagship offering, but against closed frontier and reasoning models (`claude-3-7-sonnet`, `gemini-2.5-pro`, `deepseek-reasoner`), it sits competitively in the mid-tier (`ALL_2`) capability band.
3. **Conservative `code_generation` and `agentic_multistep` gating:** Small Tier 1 models (`llama-3.1-8b-instant`, `gpt-4.1-nano`, `gemini-2.0-flash-lite`) remain Tier 1 for code and multi-step tool use so users selecting `"good_enough"` are never downgraded below reliable mid-tier models.
4. **Smart Routing safety rule:** In [src/lib/costEngine.ts](./src/lib/costEngine.ts), smart routing (40% easy-request offload to the cheapest Tier 1 model) only triggers when the recommended `targetModel` is above Tier 1 for that task—preventing redundant routing calculations when the workload is already running on a Tier 1 model.
