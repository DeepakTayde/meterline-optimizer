# Unit Economics

## Value of a Converted Customer (LTV)
**Assumptions:**
- Average Meterline target customer spends **$15,000/month** ($180,000/year) on LLM APIs before optimization.
- After Meterline's routing + committed capacity, their net spend through Meterline is **$10,000/month** ($120,000/year).
- Meterline takes a **15% gross margin** on committed capacity resale + routing gateway fees = **$1,500/month ($18,000/year ARR)** in net revenue per customer.
- Assuming an average customer lifetime of **24 months** (low churn once integrated into the API gateway), **LTV = $36,000** (or **$28,800** at 80% net margin after support/infra).

## Customer Acquisition Cost (CAC) by Channel
All GTM channels use $0 paid ad spend, so CAC is purely engineering/founder time amortized over leads:
- **Show HN / X Organic Launch:** ~15 hours of founder/eng time ($1,500 internal cost) → 20 qualified leads, 2 customers → **~$750 CAC**.
- **Community & Slack/Discord Teardowns:** ~10 hours/month ($1,000) → 1 customer/month → **~$1,000 CAC**.
- **Direct Founder Outreach:** ~10 hours/month ($1,000) → 1 customer/month → **~$1,000 CAC**.
- **Blended Tool Hosting & LLM Intake Cost:** ~$50/month (negligible at <$0.01 per intake call).
- **Sales Closing Cost:** ~5 hours of founder/AE time per closed deal (~$500).
- **Total Blended CAC:** **~$1,500 per paying customer** (LTV:CAC ratio of **~19:1**).

## Required Conversion Rates to Be Profitable
To break even on a $1,500 CAC with an $18,000 ARR customer, Meterline only needs **1 paying customer per ~120 high-intent reports**:
- **Report Calculated → Email Captured:** 20% (200 reports → 40 leads)
- **Email Captured → High-Savings Call Booked (>$1k/mo):** 15% (40 leads → 6 calls)
- **Call Booked → Paying Customer:** 20% (6 calls → 1.2 customers)
- **Overall Report-to-Customer Rate:** **0.6%** (1 customer per ~167 completed reports).

Even at half these conversion rates (0.3%), the tool remains highly profitable because marginal cost per report is near zero.

## Path to $1M ARR in 18 Months
- **$1,000,000 ARR ÷ $18,000 average ARR per customer = 56 paying customers** (roughly **3.1 new customers/month** over 18 months).
- At a **0.6% report-to-customer conversion rate**, Meterline needs **~520 completed reports/month** (~17 reports/day).
- **What must be true:**
  1. Organic SEO + shareable `/report/[id]` OG links compound to bring ~1,700+ monthly visitors (at a 30% visit-to-report rate).
  2. Every major provider price drop (OpenAI, Anthropic, Google) triggers a fresh wave of re-audits and social shares.
  3. At least 25% of leads have >$5k/month in current LLM spend so the average contract size holds at $18k ARR.
