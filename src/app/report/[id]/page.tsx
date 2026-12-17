import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getSupabaseAdmin } from "@/lib/supabase";
import { ReportSummary } from "@/lib/costEngine";
import { ResultsView } from "@/components/ResultsView";

async function getPublicReport(id: string) {
  const supabase = getSupabaseAdmin();
  // Explicitly select ONLY non-PII columns (email and company_name are never fetched)
  const { data } = await supabase
    .from("reports")
    .select("id, summary, total_annual_savings, created_at")
    .eq("id", id)
    .single();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getPublicReport(id);
  if (!report) return { title: "Report Not Found | Meterline" };

  const savings = Math.round(Number(report.total_annual_savings)).toLocaleString("en-US");
  const title = `Save $${savings}/year on LLM API Costs — Meterline Audit`;
  const description = `See how this LLM workload cuts API spend by $${savings}/year using model downgrades, caching, batching, and routing.`;

  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

async function ReportContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getPublicReport(id);
  if (!report) notFound();

  const summary = report.summary as ReportSummary;

  return (
    <>
      <header className="mb-8 space-y-2">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9B8AFF]">
          Shared Meterline Audit
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-[#F5F7FC] sm:text-4xl">
          LLM Cost Optimization Report
        </h1>
        <p className="text-sm text-[#929BAD]">
          Generated on {new Date(report.created_at).toLocaleDateString()} • Personal &amp; company details stripped for privacy.
        </p>
      </header>
      <ResultsView summary={summary} isPublic />
    </>
  );
}

export default function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#090B10] text-[#F5F7FC]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[360px] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(118,92,255,0.12),transparent)]"
      />
      <main className="relative mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Suspense fallback={<p className="text-sm text-[#929BAD]">Loading optimization report...</p>}>
          <ReportContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
