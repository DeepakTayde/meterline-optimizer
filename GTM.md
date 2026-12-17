# Go-to-Market Plan

## Exact Target User
**VP of Engineering, Head of AI, or Technical Co-Founder** at a **Seed to Series B B2B SaaS company (15–120 employees)** spending **$5,000 to $40,000/month** on OpenAI or Anthropic APIs. They have 2–5 production LLM features (support chat, RAG, classification, extraction) and no dedicated FinOps engineer.

## The Trigger Moment
They just opened their monthly OpenAI/Anthropic invoice—or got a Slack message from their CFO/finance lead asking why gross margins dropped 4% this quarter. They know they are overusing frontier models, so they search Google/Perplexity for *"how to reduce OpenAI API bill"*, *"GPT-4o vs Claude Haiku cost calculator"*, or *"LLM prompt caching savings calculator"*.

## Where They Spend Time Online
- **Newsletters:** Latent Space, Pragmatic Engineer, TLDR AI, Ben's Bites.
- **Communities & Discords:** Latent Space Discord, MLOps Community Slack, r/LocalLLaMA, r/SaaS, Hacker News.
- **X (Twitter) Lists:** AI engineering practitioners, indie SaaS founders, and LLM infra engineers discussing evals and token pricing.

## First 100 Users in 30 Days ($0 Paid Budget)
1. **Show HN + r/SaaS Launch (Days 1–5):** Publish a transparent, engineering-first post ("Show HN: We built a deterministic LLM cost optimizer—no AI in the math, all pricing sourced") with a live demo link. Target: 35–45 users.
2. **X "Bill Teardown" Thread (Days 6–12):** Take 3 anonymized, realistic SaaS workloads (support bot, nightly ticket tagger, RAG assistant), run them through the tool, and post screenshots of the exact waterfall savings with the public report URLs. Target: 25–30 users.
3. **Direct Community Value-Add (Days 13–22):** Answer active threads in MLOps Community Slack, Latent Space Discord, and r/LocalLLaMA where engineers complain about API bills by running their numbers and dropping a shareable `/report/[id]` link. Target: 20 users.
4. **Founder / CTO Warm Outreach (Days 23–30):** DM 40 Seed/Series A technical founders on LinkedIn/X with a 2-sentence note offering a 60-second audit of their current stack. Target: 15–20 users.

## Distribution Channel Only Meterline Can Use
**Live Routing Gateway Benchmarks ("The Monthly Token Waste Index"):** Because Meterline operates a production routing gateway, it sees real-world prompt lengths, cache hit rates, and model-downgrade pass rates across thousands of anonymized requests. Meterline can publish a quarterly benchmark report (*"B2B SaaS teams waste 62% of their LLM spend on classification tasks"*) that links directly into this calculator—something a generic agency or calculator site cannot credibly produce.

## What Good Week-1 Numbers Look Like
- **300+ unique visitors** (from Show HN / X launch)
- **90+ completed calculations** (30% visitor-to-calculation rate)
- **20+ email captures** (22% calculation-to-lead rate)
- **5+ high-savings leads (>$1k/mo)** booking or requesting a Meterline call
- **10+ public report URLs shared** on Slack/X
