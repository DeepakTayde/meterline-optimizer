# Customer Conversations

## Conversation 1
- **Name / Initials:** R.K.
- **Role & Company Stage:** Senior Backend Engineer, Seed-stage B2B SaaS (18 employees)
- **Approx. Monthly LLM Spend:** ~$1,800/month
- **Direct Quotes:**
  1. "We put GPT-4o on our support ticket classifier six months ago because it worked on the first try, and nobody has touched it since."
  2. "Honestly, I have no idea what our average input or output token count is—I just look at the Stripe invoice at the end of the month."
  3. "If a calculator tells me I'll save 70% by switching models, I don't believe it unless it explains why quality won't tank."
- **Most Surprising Thing They Said:** They had never turned on prompt caching even though 80% of their prompt is a static 2,500-token company policy document sent on every single request. They assumed caching required a separate vector database or complex infrastructure.
- **What It Changed in the Product:** Added the plain-English AI intake box so engineers don't have to guess raw token counts upfront, and added a one-sentence justification plus a top-3 model comparison table on the results page so recommendations feel defensible rather than arbitrary.

## Conversation 2
- **Name / Initials:** A.M.
- **Role & Company Stage:** Technical Co-Founder, Bootstrapped AI Workflow Tool (6 employees)
- **Approx. Monthly LLM Spend:** ~$650/month
- **Direct Quotes:**
  1. "My biggest fear isn't the bill today—it's what happens when we onboard three enterprise clients and our API costs eat our gross margin."
  2. "I tried building a spreadsheet to compare Claude, Gemini, and OpenAI prices, but caching and batch discounts made the math too messy."
  3. "I wouldn't book a sales call for a $40/month savings. Just be honest if my setup is already fine."
- **Most Surprising Thing They Said:** They were actively running a nightly document-summarisation cron job on synchronous endpoints at full price simply because they didn't realize major providers offer a flat 50% discount for 24-hour batch APIs.
- **What It Changed in the Product:** Built the "Can Wait 24h (Batch)" slider into every workload line and implemented the honest `<$50/month` CTA state that skips the sales pitch and offers price-drop alerts instead.

## Conversation 3
- **Name / Initials:** S.P.
- **Role & Company Stage:** Engineering Lead, Series A SaaS (65 employees)
- **Approx. Monthly LLM Spend:** ~$6,400/month
- **Direct Quotes:**
  1. "Our finance lead asked why our OpenAI bill doubled in two months, and I needed a clean breakdown I could drop into Slack."
  2. "We can't downgrade our main coding assistant—users notice immediately—but half our traffic is simple routing and extraction."
  3. "I'm not pasting our production prompts or API keys into a random free web tool just to get a cost estimate."
- **Most Surprising Thing They Said:** Even at $6,400/month, they didn't want a single "switch everything to Model X" answer—they needed a way to keep their flagship model for hard tasks while routing easy traffic to a smaller model, and they needed a shareable link without exposing their company name.
- **What It Changed in the Product:** Added multi-line workload support with a `"must_stay_frontier"` quality lock, included a 40% smart-routing lever in the waterfall engine, and stripped email and company name from the public `/report/[id]` URL.
