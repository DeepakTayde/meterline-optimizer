# Product & Growth Metrics

## North Star Metric
**Qualified High-Savings Leads Captured per Week** (number of unique work emails submitted where estimated savings exceed **$1,000/month**).

**Why:** This is a periodic B2B lead-generation tool that an engineering team only uses 2–4 times a year (after a big bill or a new model release). Daily Active Users (DAU) or retention are the wrong metrics. The tool only succeeds if it attracts teams with meaningful LLM spend and builds enough trust for them to hand over their email and book a Meterline call.

## 3 Input Metrics That Drive It
1. **Intake-to-Calculation Rate:** % of visitors who complete a calculation (measures form friction and AI intake usefulness).
2. **Calculation-to-Email Rate:** % of users who see results and submit their email to save/share the report (measures trust in the math and visual clarity of the results page).
3. **Shareable Link Viral Factor:** Number of new visitors arriving via `/report/[id]` links per saved report (measures whether the OG image and public report drive organic distribution).

## What We Would Instrument First
Using PostHog or Plausible (privacy-friendly, zero cookie banner friction):
- `intake_submitted` (and `intake_failed_fallback`)
- `calculation_completed` (with `total_monthly_savings` and `cta_mode` properties)
- `lead_captured` (with `spend_band` and `cta_mode`)
- `public_report_viewed` (with referrer)

## What Number Would Make Us Change Direction
If **Calculation-to-Email Rate stays below 5%** after 200+ completed calculations (despite a healthy >25% intake-to-calculation rate), it means engineers don't trust our model-tier recommendations or don't see enough value in saving/sharing the report. We would pause distribution and add a live side-by-side prompt quality spot-check to build trust.
