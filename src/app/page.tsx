"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { MODELS } from "@/lib/models";
import { QualityRequirement, TaskType, WorkloadLine } from "@/lib/schema";
import { analyzeWorkload, ReportSummary } from "@/lib/costEngine";
import { ResultsView } from "@/components/ResultsView";

const STORAGE_KEY = "meterline_workload_v1";

const DEFAULT_LINE: WorkloadLine = {
  id: "line-1",
  name: "Customer Support Bot",
  provider: "OpenAI",
  modelId: "gpt-4o",
  requestsPerMonth: 50000,
  avgInputTokens: 1200,
  avgOutputTokens: 300,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixShare: 0.5,
  batchableShare: 0,
};

const DEFAULT_LINES: WorkloadLine[] = [DEFAULT_LINE];
let cachedLines: WorkloadLine[] | null = null;
const listeners = new Set<() => void>();

function getSnapshot(): WorkloadLine[] {
  if (cachedLines !== null) return cachedLines;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedLines = parsed;
        return cachedLines;
      }
    }
  } catch {
    // Ignore corrupt localStorage
  }
  cachedLines = DEFAULT_LINES;
  return cachedLines;
}

function getServerSnapshot(): WorkloadLine[] {
  return DEFAULT_LINES;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function writeStoredLines(next: WorkloadLine[]) {
  cachedLines = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  for (const listener of listeners) {
    listener();
  }
}

export default function HomePage() {
  const lines = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setLines = useCallback(
    (updater: WorkloadLine[] | ((prev: WorkloadLine[]) => WorkloadLine[])) => {
      const prev = getSnapshot();
      const next = typeof updater === "function" ? updater(prev) : updater;
      writeStoredLines(next);
    },
    []
  );

  // Plain-English AI intake state
  const [plainText, setPlainText] = useState("");
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [intakeError, setIntakeError] = useState<string | null>(null);
  const [intakeNotes, setIntakeNotes] = useState<string | null>(null);

  // Results & Lead Capture state
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("$1k-$5k/mo");
  const [saving, setSaving] = useState(false);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  async function handlePlainEnglishParse() {
    if (!plainText.trim()) return;
    setIntakeLoading(true);
    setIntakeError(null);
    setIntakeNotes(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: plainText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setIntakeError(data.error || "Could not parse description. Please use the manual form below.");
        return;
      }
      setLines(data.lines);
      setIntakeNotes(data.notes || "Review the extracted fields below (inferred fields are highlighted) before calculating.");
      setSummary(null);
    } catch {
      setIntakeError("Network error while calling AI intake. Please use the manual form below.");
    } finally {
      setIntakeLoading(false);
    }
  }

  function updateLine(index: number, patch: Partial<WorkloadLine>) {
    setLines((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function addLine() {
    setLines((prev) => [
      ...prev,
      { ...DEFAULT_LINE, id: `line-${Date.now()}`, name: `Workload ${prev.length + 1}` },
    ]);
  }

  function removeLine(index: number) {
    setLines((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  }

  function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    setSummary(analyzeWorkload(lines));
    setSavedUrl(null);
  }

  async function handleSaveReport(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, companyName, role, spendBand, lines }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "Failed to save report.");
        return;
      }
      setSavedUrl(data.reportUrl);
    } catch {
      setSaveError("Network error while saving report.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-slate-900">
      <header className="mb-8 space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Meterline Free Tool</p>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Stop Overpaying for Frontier LLM APIs
        </h1>
        <p className="text-base text-slate-600">
          Describe your AI workload in plain English or enter your numbers to see exact monthly savings from model downgrades, prompt caching, batching, and routing.
        </p>
      </header>

      {/* Plain-English AI Intake */}
      <section className="mb-8 rounded-xl border border-indigo-200 bg-indigo-50/60 p-5">
        <label htmlFor="plain-intake" className="block text-sm font-bold text-indigo-950">
          Quick Start: Describe your workload in plain English (AI-assisted)
        </label>
        <textarea
          id="plain-intake"
          rows={3}
          maxLength={1500}
          value={plainText}
          onChange={(e) => setPlainText(e.target.value)}
          placeholder='e.g., "We run a support bot on GPT-4o with 40k chats/month and a long system prompt, plus a nightly job tagging 200k tickets."'
          className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={intakeLoading || !plainText.trim()}
            onClick={handlePlainEnglishParse}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {intakeLoading ? "Extracting..." : "Auto-Fill Form with AI"}
          </button>
          <span className="text-xs text-slate-500">{plainText.length}/1500 chars • Math is 100% deterministic</span>
        </div>
        {intakeError && <p className="mt-2 text-sm font-medium text-red-700">{intakeError}</p>}
        {intakeNotes && <p className="mt-2 text-sm font-medium text-indigo-900">{intakeNotes}</p>}
      </section>

      {/* Manual / Review Workload Form */}
      <form onSubmit={handleCalculate} className="space-y-6">
        {lines.map((line, idx) => (
          <div key={line.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <input
                aria-label="Workload name"
                value={line.name}
                onChange={(e) => updateLine(idx, { name: e.target.value })}
                className="font-bold text-slate-900 border-b border-transparent focus:border-indigo-500 focus:outline-none"
              />
              {lines.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeLine(idx)}
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  Remove
                </button>
              )}
            </div>

            {line.inferredFields && line.inferredFields.length > 0 && (
              <p className="rounded bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
                <strong>AI inferred:</strong> {line.inferredFields.join(", ")} — please review before calculating.
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600">Current Model</label>
                <select
                  value={line.modelId}
                  onChange={(e) => {
                    const m = MODELS.find((x) => x.id === e.target.value);
                    if (m) updateLine(idx, { modelId: m.id, provider: m.provider });
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
                >
                  {MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.provider} — {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Task Type</label>
                <select
                  value={line.taskType}
                  onChange={(e) => updateLine(idx, { taskType: e.target.value as TaskType })}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
                >
                  <option value="chat">Chat / Assistant</option>
                  <option value="classification_extraction">Classification / Extraction</option>
                  <option value="summarisation">Summarisation</option>
                  <option value="code_generation">Code Generation</option>
                  <option value="rag_qa">RAG / Q&amp;A</option>
                  <option value="agentic_multistep">Agentic / Multi-step</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Quality Requirement</label>
                <select
                  value={line.qualityRequirement}
                  onChange={(e) => updateLine(idx, { qualityRequirement: e.target.value as QualityRequirement })}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
                >
                  <option value="must_stay_frontier">Must stay frontier</option>
                  <option value="good_enough">Good enough is fine</option>
                  <option value="cheapest_that_works">Cheapest that works</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Requests / Month</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={line.requestsPerMonth}
                  onChange={(e) => updateLine(idx, { requestsPerMonth: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Avg Input Tokens</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={line.avgInputTokens}
                  onChange={(e) => updateLine(idx, { avgInputTokens: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Avg Output Tokens</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={line.avgOutputTokens}
                  onChange={(e) => updateLine(idx, { avgOutputTokens: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Repeated Prefix (Caching): {Math.round(line.repeatedPrefixShare * 100)}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(line.repeatedPrefixShare * 100)}
                  onChange={(e) => updateLine(idx, { repeatedPrefixShare: Number(e.target.value) / 100 })}
                  className="mt-2 w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Can Wait 24h (Batch): {Math.round(line.batchableShare * 100)}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(line.batchableShare * 100)}
                  onChange={(e) => updateLine(idx, { batchableShare: Number(e.target.value) / 100 })}
                  className="mt-2 w-full"
                />
              </div>
            </div>
          </div>
        ))}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={addLine}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            + Add Workload Line
          </button>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Calculate Savings
          </button>
        </div>
      </form>

      {/* Results & Lead Capture (Only shown AFTER calculation) */}
      {summary && (
        <div className="mt-10 space-y-10">
          <ResultsView summary={summary} />

          <section id="save-report" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">
              {summary.ctaMode === "already_efficient"
                ? "Get Notified When Prices Drop for Your Stack"
                : "Save & Get Your Shareable Report Link"}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              We&apos;ll email you a permanent public link (with your email and company name stripped out).
            </p>

            {savedUrl ? (
              <div className="mt-4 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-900">
                <p className="font-semibold">Report saved & emailed!</p>
                <a href={savedUrl} className="mt-1 block font-mono underline break-all">
                  {savedUrl}
                </a>
              </div>
            ) : (
              <form onSubmit={handleSaveReport} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="email"
                  required
                  placeholder="Work email *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-lg border border-slate-300 p-2.5 text-sm"
                />
                <input
                  type="text"
                  placeholder="Company name (optional)"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="rounded-lg border border-slate-300 p-2.5 text-sm"
                />
                <input
                  type="text"
                  placeholder="Role (optional, e.g. CTO)"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="rounded-lg border border-slate-300 p-2.5 text-sm"
                />
                <select
                  aria-label="Monthly LLM spend band"
                  value={spendBand}
                  onChange={(e) => setSpendBand(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white p-2.5 text-sm"
                >
                  <option value="<$1k/mo">Under $1k/mo</option>
                  <option value="$1k-$5k/mo">$1k – $5k/mo</option>
                  <option value="$5k-$25k/mo">$5k – $25k/mo</option>
                  <option value="$25k+/mo">$25k+/mo</option>
                </select>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Email Me My Shareable Report"}
                  </button>
                  {saveError && <p className="mt-2 text-sm text-red-700">{saveError}</p>}
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
