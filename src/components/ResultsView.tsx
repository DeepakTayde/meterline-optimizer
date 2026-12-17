"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles, TrendingDown } from "lucide-react";
import { ReportSummary } from "@/lib/costEngine";
import { Card } from "@/components/ui/Card";

interface ResultsViewProps {
  summary: ReportSummary;
  isPublic?: boolean;
}

const fmt = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

export function ResultsView({ summary, isPublic = false }: ResultsViewProps) {
  const savingsPct =
    summary.totalCurrentMonthly > 0
      ? Math.round((summary.totalMonthlySavings / summary.totalCurrentMonthly) * 100)
      : 0;
  const optimizedPct = Math.max(0, 100 - savingsPct);

  const levers = [
    { label: "Model Downgrade", value: summary.leverTotals.downgrade, color: "bg-[#765CFF]" },
    { label: "Prompt Caching", value: summary.leverTotals.caching, color: "bg-[#28C997]" },
    { label: "Batch Pricing", value: summary.leverTotals.batch, color: "bg-amber-400" },
    { label: "Smart Routing", value: summary.leverTotals.routing, color: "bg-sky-400" },
    { label: "Meterline 20% Committed", value: summary.leverTotals.committed, color: "bg-[#9B8AFF]" },
  ];

  const maxLever = Math.max(...levers.map((l) => l.value), 1);

  return (
    <section aria-label="Cost Optimization Results" className="space-y-6">
      {/* Headline Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card variant="success" className="p-5 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#28C997]">
              Estimated Monthly Savings
            </p>
            <TrendingDown className="h-4 w-4 text-[#28C997]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold tracking-tight tabular-nums text-[#F5F7FC]">
            {fmt(summary.totalMonthlySavings)}
          </p>
          <p className="mt-1.5 text-xs font-medium text-[#28C997]">
            {fmt(summary.totalAnnualSavings)} / year saved
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#929BAD]">
            Current Monthly API Cost
          </p>
          <p className="mt-2 font-mono text-3xl font-bold tracking-tight tabular-nums text-[#F5F7FC]">
            {fmt(summary.totalCurrentMonthly)}
          </p>
          <p className="mt-1.5 text-xs text-[#929BAD]">Baseline unoptimized spend</p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#929BAD]">
            Optimized Monthly API Cost
          </p>
          <p className="mt-2 font-mono text-3xl font-bold tracking-tight tabular-nums text-[#9B8AFF]">
            {fmt(summary.totalOptimizedMonthly)}
          </p>
          <p className="mt-1.5 text-xs text-[#929BAD]">After all 5 sequential levers</p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#929BAD]">
            Potential Savings
          </p>
          <p className="mt-2 font-mono text-3xl font-bold tracking-tight tabular-nums text-[#F5F7FC]">
            {savingsPct}%
          </p>
          <p className="mt-1.5 text-xs text-[#929BAD]">
            Total monthly bill reduction
          </p>
        </Card>
      </div>

      {/* Conditional CTA Banner */}
      {summary.ctaMode === "meterline_high_value" && (
        <Card variant="accent" className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9B8AFF]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                High-Impact Savings Opportunity
              </div>
              <h3 className="text-lg font-bold text-[#F5F7FC]">
                You are leaving {fmt(summary.totalAnnualSavings)}/year on the table.
              </h3>
              <p className="text-sm leading-relaxed text-[#929BAD]">
                At your volume, Meterline&apos;s committed API capacity + automatic routing gateway can capture these savings in under a week with zero prompt rewrites.
              </p>
            </div>
            <a
              href="#save-report"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#28C997] px-4 text-sm font-semibold text-[#090B10] transition-colors hover:bg-[#35D7A4]"
            >
              <span>Book a 15-min Architecture Call</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </Card>
      )}

      {summary.ctaMode === "already_efficient" && (
        <Card variant="elevated" className="p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#28C997]" aria-hidden="true" />
            <div>
              <h3 className="text-base font-semibold text-[#F5F7FC]">Your stack is already lean.</h3>
              <p className="mt-1 text-sm text-[#929BAD]">
                Estimated savings are under $50/month—we won&apos;t invent fake numbers. Leave your email below and we&apos;ll only ping you when providers drop prices for your stack.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Comparison & Waterfall Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Spend Comparison Visualization */}
        <Card className="p-6 flex flex-col justify-between space-y-5">
          <div>
            <h3 className="text-base font-semibold text-[#F5F7FC]">
              Monthly Spend Comparison
            </h3>
            <p className="mt-1 text-xs text-[#929BAD]">
              Side-by-side view of current API expenditure vs. optimized run rate.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#929BAD]">Current API Spending</span>
                <span className="font-mono font-semibold tabular-nums text-[#F5F7FC]">
                  {fmt(summary.totalCurrentMonthly)}/mo
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#171E2B]">
                <div className="h-full w-full rounded-full bg-white/25" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#929BAD]">Optimized API Spending</span>
                <span className="font-mono font-semibold tabular-nums text-[#9B8AFF]">
                  {fmt(summary.totalOptimizedMonthly)}/mo ({optimizedPct}%)
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#171E2B]">
                <div
                  className="h-full rounded-full bg-[#765CFF] transition-all duration-500"
                  style={{
                    width: `${summary.totalCurrentMonthly > 0 ? Math.max(optimizedPct, summary.totalOptimizedMonthly > 0 ? 3 : 0) : 0}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#28C997]">Total Monthly Savings</span>
                <span className="font-mono font-semibold tabular-nums text-[#28C997]">
                  {fmt(summary.totalMonthlySavings)}/mo ({savingsPct}%)
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#171E2B]">
                <div
                  className="h-full rounded-full bg-[#28C997] transition-all duration-500"
                  style={{
                    width: `${summary.totalCurrentMonthly > 0 ? Math.max(savingsPct, summary.totalMonthlySavings > 0 ? 3 : 0) : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#0D1119] px-4 py-3 text-xs text-[#929BAD]">
            Annualized impact:{" "}
            <span className="font-mono font-semibold text-[#28C997]">
              {fmt(summary.totalAnnualSavings)}/year
            </span>{" "}
            retained without sacrificing your selected quality tier.
          </div>
        </Card>

        {/* Lever Contribution Waterfall */}
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-[#F5F7FC]">
              Monthly Savings by Optimization Lever
            </h3>
            <p className="mt-1 text-xs text-[#929BAD]">
              Applied sequentially (Downgrade → Caching → Batch → Routing → Committed) so savings are never double-counted.
            </p>
          </div>

          <div className="space-y-3.5">
            {levers.map((lever) => {
              const shareOfSavings =
                summary.totalMonthlySavings > 0
                  ? Math.round((lever.value / summary.totalMonthlySavings) * 100)
                  : 0;
              return (
                <div key={lever.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#F5F7FC]">{lever.label}</span>
                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      <span className="text-xs text-[#929BAD]">{shareOfSavings}%</span>
                      <span className="font-semibold text-[#F5F7FC]">
                        {fmt(lever.value)}/mo
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#171E2B]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${lever.color}`}
                      style={{
                        width: `${Math.max((lever.value / maxLever) * 100, lever.value > 0 ? 3 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Per-Line Breakdown & Top 3 Models */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold tracking-tight text-[#F5F7FC]">
            Workload Breakdown
          </h3>
          <span className="text-xs text-[#929BAD]">
            {summary.lines.length} {summary.lines.length === 1 ? "workload" : "workloads"} analyzed
          </span>
        </div>

        {summary.lines.map((line) => (
          <Card key={line.lineId} className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div>
                <h4 className="text-base font-semibold text-[#F5F7FC]">{line.name}</h4>
                <p className="mt-1 text-sm text-[#929BAD]">
                  <span>{line.currentModel.name}</span>{" "}
                  <span className="font-mono text-xs">({fmt(line.baselineMonthlyCost)}/mo)</span>
                  <span className="mx-2 text-[#929BAD]/60">→</span>
                  <strong className="font-semibold text-[#9B8AFF]">
                    {line.recommendedModel.name}
                  </strong>{" "}
                  <span className="font-mono text-xs">({fmt(line.optimizedMonthlyCost)}/mo)</span>
                </p>
              </div>
              <span className="rounded-full border border-[#28C997]/30 bg-[#28C997]/15 px-3 py-1 font-mono text-xs font-semibold tabular-nums text-[#28C997]">
                Save {fmt(line.savings.totalMonthly)}/mo
              </span>
            </div>

            <p className="text-sm leading-relaxed text-[#929BAD]">{line.reason}</p>

            {/* Top 3 Model Comparison */}
            <div className="overflow-x-auto rounded-xl border border-white/[0.07] bg-[#0D1119]">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.07] bg-[#171E2B]/60 text-[11px] font-semibold uppercase tracking-wider text-[#929BAD]">
                    <th className="px-4 py-2.5">Option</th>
                    <th className="px-4 py-2.5">Est. Raw Cost</th>
                    <th className="px-4 py-2.5">Quality Tier</th>
                    <th className="px-4 py-2.5">Trade-off</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {line.topOptions.map((opt) => (
                    <tr
                      key={opt.model.id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3 font-medium text-[#F5F7FC]">
                        {opt.model.name}{" "}
                        <span className="text-xs text-[#929BAD]">({opt.model.provider})</span>
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-[#F5F7FC]">
                        {fmt(opt.monthlyCost)}/mo
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md border border-white/[0.08] bg-[#171E2B] px-2 py-0.5 font-mono text-xs text-[#9B8AFF]">
                          Tier {opt.qualityTier}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#929BAD]">{opt.tradeoff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ))}
      </div>

      {isPublic && (
        <Card variant="accent" className="p-6 text-center">
          <p className="text-base font-semibold text-[#F5F7FC]">
            Want to calculate savings for your own LLM stack?
          </p>
          <p className="mt-1 text-sm text-[#929BAD]">
            Run a deterministic cost audit across 18 frontier and efficient models in under a minute.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-[#765CFF] px-5 text-sm font-semibold text-[#F5F7FC] transition-colors hover:bg-[#846DFF]"
          >
            Run Free Cost Audit
          </Link>
        </Card>
      )}
    </section>
  );
}
