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

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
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
      <header className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Shared Meterline Audit</p>
        <h1 className="mt-1 text-3xl font-extrabold">LLM Cost Optimization Report</h1>
        <p className="mt-1 text-sm text-slate-500">
          Generated on {new Date(report.created_at).toLocaleDateString()} • Personal &amp; company details stripped for privacy.
        </p>
      </header>
      <ResultsView summary={summary} isPublic />
    </>
  );
}

export default function PublicReportPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-slate-900">
      <Suspense fallback={<p className="text-sm text-slate-500">Loading optimization report...</p>}>
        <ReportContent params={params} />
      </Suspense>
    </main>
  );
}
