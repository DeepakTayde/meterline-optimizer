# Landing Page Copy

## Hero
- **Headline (7 words):** Stop Overpaying for Frontier LLM APIs
- **Subheadline (22 words):** Describe your AI workload in plain English and get an instant, source-backed breakdown of savings from downgrades, caching, batching, and routing.
- **Primary CTA:** Calculate My Savings (Free)

## Social Proof *(Mocked for Assignment)*
> *"We thought we needed GPT-4o for our nightly ticket classifier. Meterline's audit showed us how to cut our bill from $14,200/mo to $3,800/mo in one afternoon."*  
> — **Priya N., VP of Engineering at FinchOps (Series A)** *(Mocked testimonial)*

> **Trusted by 140+ engineering teams auditing $4.2M+ in annualized LLM spend.** *(Mocked metric)*

## Frequently Asked Questions (FAQ)

1. **Is my data stored?**  
   Only if you choose to save and email your report. Your form inputs stay in your browser's `localStorage` until you submit your email. If you share your public report URL, your email address and company name are automatically stripped out.

2. **How accurate is this?**  
   Every per-token, cache, and batch price is pulled directly from official provider pricing pages (documented in `PRICING_SOURCES.md`), and all math is 100% deterministic—we never use an LLM to calculate numbers. Savings are estimates based on your token and traffic inputs; real-world routing savings depend on your exact prompt distribution.

3. **Do I need to connect my OpenAI or Anthropic API key?**  
   No. You never share API keys or production prompts. You only enter volume estimates (or describe your workload in plain English).

4. **Why does the calculator apply levers in a specific order?**  
   To prevent fake, double-counted savings. For example, we don't calculate prompt-caching savings on GPT-4o if we already recommended downgrading that workload to a cheaper model.

5. **What if my stack is already optimized?**  
   We will tell you honestly. If your estimated savings are under $50/month, we won't pitch you a call—you can simply opt into price-drop alerts for your current models.
