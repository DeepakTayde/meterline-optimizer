"use client";

import Link from "next/link";
import { ReportSummary } from "@/lib/costEngine";

interface ResultsViewProps {
  summary: ReportSummary;
  isPublic?: boolean;
}

const fmt = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function ResultsView({ summary, isPublic = false }: ResultsViewProps) {
  const levers = [
    { label: "Model Downgrade", value: summary.leverTotals.downgrade, color: "bg-indigo-600" },
    { label: "Prompt Caching", value: summary.leverTotals.caching, color: "bg-emerald-600" },
    { label: "Batch Pricing", value: summary.leverTotals.batch, color: "bg-amber-500" },
    { label: "Smart Routing", value: summary.leverTotals.routing, color: "bg-sky-600" },
    { label: "Meterline 20% Committed", value: summary.leverTotals.committed, color: "bg-slate-900" },
  ];

  const maxLever = Math.max(...levers.map((l) => l.value), 1);

  return (
    <section aria-label="Cost Optimization Results" className="space-y-8">
      {/* Headline Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-600">Current Monthly Spend</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{fmt(summary.totalCurrentMonthly)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-600">Optimized Monthly Spend</p>
          <p className="mt-1 text-3xl font-bold text-indigo-700">{fmt(summary.totalOptimizedMonthly)}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
          <p className="text-sm font-medium text-emerald-800">Estimated Annual Savings</p>
          <p className="mt-1 text-3xl font-extrabold text-emerald-700">{fmt(summary.totalAnnualSavings)}</p>
          <p className="mt-1 text-xs text-emerald-800">{fmt(summary.totalMonthlySavings)} / month saved</p>
        </div>
      </div>

      {/* Conditional CTA Banner */}
      {summary.ctaMode === "meterline_high_value" && (
        <div className="rounded-xl bg-slate-900 p-6 text-white shadow-md">
          <h3 className="text-lg font-bold">You are leaving {fmt(summary.totalAnnualSavings)}/year on the table.</h3>
          <p className="mt-1 text-sm text-slate-300">
            At your volume, Meterline&apos;s committed API capacity + automatic routing gateway can capture these savings in under a week with zero prompt rewrites.
          </p>
          <a
            href="#save-report"
            className="mt-4 inline-block rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Book a 15-min Meterline Architecture Call
          </a>
        </div>
      )}

      {summary.ctaMode === "already_efficient" && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="text-base font-bold text-slate-900">Your stack is already lean.</h3>
          <p className="mt-1 text-sm text-slate-600">
            Estimated savings are under $50/month—we won&apos;t invent fake numbers. Leave your email below and we&apos;ll only ping you when providers drop prices for your stack.
          </p>
        </div>
      )}

      {/* Lever Contribution Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900">Monthly Savings by Optimization Lever</h3>
        <p className="mt-1 text-xs text-slate-500">
          Applied sequentially (Downgrade → Caching → Batch → Routing → Committed) so savings are never double-counted.
        </p>
        <div className="mt-4 space-y-3">
          {levers.map((lever) => (
            <div key={lever.label} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-700">{lever.label}</span>
                <span className="font-semibold text-slate-900">{fmt(lever.value)}/mo</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${lever.color}`}
                  style={{ width: `${Math.max((lever.value / maxLever) * 100, lever.value > 0 ? 2 : 0)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Per-Line Breakdown & Top 3 Models */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900">Workload Breakdown</h3>
        {summary.lines.map((line) => (
          <div key={line.lineId} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-bold text-slate-900">{line.name}</h4>
                <p className="text-sm text-slate-600">
                  {line.currentModel.name} ({fmt(line.baselineMonthlyCost)}/mo) →{" "}
                  <strong className="text-indigo-700">{line.recommendedModel.name}</strong> ({fmt(line.optimizedMonthlyCost)}/mo)
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-800">
                Save {fmt(line.savings.totalMonthly)}/mo
              </span>
            </div>

            <p className="text-sm text-slate-700">{line.reason}</p>

            {/* Top 3 Model Comparison */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-4">Option</th>
                    <th className="py-2 pr-4">Est. Raw Cost</th>
                    <th className="py-2 pr-4">Quality Tier</th>
                    <th className="py-2">Trade-off</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {line.topOptions.map((opt) => (
                    <tr key={opt.model.id}>
                      <td className="py-2 pr-4 font-medium text-slate-900">
                        {opt.model.name} <span className="text-xs text-slate-500">({opt.model.provider})</span>
                      </td>
                      <td className="py-2 pr-4 font-mono text-slate-800">{fmt(opt.monthlyCost)}/mo</td>
                      <td className="py-2 pr-4">Tier {opt.qualityTier}</td>
                      <td className="py-2 text-slate-600">{opt.tradeoff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {isPublic && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-6 text-center">
          <p className="font-semibold text-indigo-950">Want to calculate savings for your own LLM stack?</p>
          <Link
            href="/"
            className="mt-3 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Run Free Cost Audit
          </Link>
        </div>
      )}
    </section>
  );
}
