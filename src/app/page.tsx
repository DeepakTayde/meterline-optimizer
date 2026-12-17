"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import {
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Plus,
  Sparkles,
} from "lucide-react";
import { WorkloadLine } from "@/lib/schema";
import { analyzeWorkload, ReportSummary } from "@/lib/costEngine";
import { AiWorkloadAssistant } from "@/components/AiWorkloadAssistant";
import { WorkloadCard } from "@/components/WorkloadCard";
import { ResultsView } from "@/components/ResultsView";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FieldLabel, SelectField, TextInput } from "@/components/ui/FormControls";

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
  const resultsRef = useRef<HTMLDivElement | null>(null);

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
  const [calculatedTick, setCalculatedTick] = useState(0);
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("$1k-$5k/mo");
  const [saving, setSaving] = useState(false);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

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
      setIntakeNotes(
        data.notes ||
          "Review the extracted fields below (inferred fields are highlighted) before calculating."
      );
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
    setCalculatedTick((c) => c + 1);
    setSavedUrl(null);
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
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

  async function handleCopyReportUrl() {
    if (!savedUrl) return;
    try {
      await navigator.clipboard.writeText(savedUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#090B10] text-[#F5F7FC]">
      {/* Subtle top ambient radial accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(118,92,255,0.14),transparent)]"
      />

      <main className="relative mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {/* Header */}
        <header className="mb-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#765CFF]/35 bg-[#765CFF]/10 px-3 py-1">
            <Sparkles className="h-3 w-3 text-[#9B8AFF]" aria-hidden="true" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9B8AFF]">
              Meterline Free Tool
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-[-0.03em] leading-[1.12] text-[#F5F7FC] sm:text-4xl lg:text-5xl">
            Stop Overpaying for{" "}
            <span className="bg-gradient-to-r from-[#9B8AFF] to-[#765CFF] bg-clip-text text-transparent">
              Frontier LLM APIs
            </span>
          </h1>

          <p className="text-base leading-relaxed text-[#929BAD] sm:text-lg">
            Describe your AI workload or enter your usage numbers to discover how much you can save with smarter model selection, prompt caching, batching, and routing.
          </p>
        </header>

        <div className="space-y-8">
          {/* Plain-English AI Intake */}
          <AiWorkloadAssistant
            plainText={plainText}
            onChangeText={setPlainText}
            onParse={handlePlainEnglishParse}
            loading={intakeLoading}
            error={intakeError}
            notes={intakeNotes}
          />

          {/* Workload Configuration Section */}
          <form onSubmit={handleCalculate} className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-[#F5F7FC]">
                  Workload Configuration
                </h2>
                <p className="mt-0.5 text-sm text-[#929BAD]">
                  Adjust token volumes, quality constraints, and caching or batching eligibility per workload.
                </p>
              </div>
              <span className="font-mono text-xs text-[#929BAD]">
                {lines.length} {lines.length === 1 ? "line" : "lines"} configured
              </span>
            </div>

            <div className="space-y-5">
              {lines.map((line, idx) => (
                <WorkloadCard
                  key={line.id}
                  line={line}
                  index={idx}
                  canRemove={lines.length > 1}
                  onUpdate={updateLine}
                  onRemove={removeLine}
                />
              ))}
            </div>

            {/* Workload Management Actions */}
            <div className="flex flex-col-reverse gap-3 rounded-2xl border border-white/[0.08] bg-[#10141D] p-4 sm:flex-row sm:items-center sm:justify-between">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={addLine}
                icon={<Plus className="h-4 w-4 text-[#9B8AFF]" aria-hidden="true" />}
                className="w-full sm:w-auto"
              >
                + Add Workload Line
              </Button>

              <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-3">
                {calculatedTick > 0 && summary && (
                  <span className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#28C997]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Audit updated
                  </span>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  icon={<Calculator className="h-4 w-4" aria-hidden="true" />}
                  className="w-full sm:w-auto"
                >
                  Calculate Savings
                </Button>
              </div>
            </div>
          </form>

          {/* Results & Lead Capture (Only shown AFTER calculation) */}
          {summary && (
            <div ref={resultsRef} id="results-dashboard" className="scroll-mt-8 space-y-8 pt-4">
              <div className="border-t border-white/[0.08] pt-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#28C997]">
                      Optimization Audit Complete
                    </p>
                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#F5F7FC]">
                      Savings &amp; Cost Breakdown
                    </h2>
                  </div>
                </div>

                <ResultsView summary={summary} />
              </div>

              <Card id="save-report" variant="elevated" className="p-6 sm:p-8">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#765CFF]/35 bg-[#765CFF]/15 text-[#9B8AFF]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#F5F7FC]">
                      {summary.ctaMode === "already_efficient"
                        ? "Get Notified When Prices Drop for Your Stack"
                        : "Save & Get Your Shareable Report Link"}
                    </h3>
                    <p className="mt-1 text-sm text-[#929BAD]">
                      We&apos;ll email you a permanent public link with your email and company name stripped out.
                    </p>
                  </div>
                </div>

                {savedUrl ? (
                  <div className="mt-6 rounded-xl border border-[#28C997]/35 bg-[#28C997]/10 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#28C997]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Report saved &amp; emailed!</span>
                    </div>
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <a
                        href={savedUrl}
                        className="font-mono text-sm text-[#F5F7FC] underline decoration-[#28C997]/60 underline-offset-4 break-all hover:text-[#28C997]"
                      >
                        {savedUrl}
                      </a>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={handleCopyReportUrl}
                        icon={
                          copiedUrl ? (
                            <Check className="h-3.5 w-3.5 text-[#28C997]" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )
                        }
                        className="shrink-0"
                      >
                        {copiedUrl ? "Copied" : "Copy link"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSaveReport} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <FieldLabel htmlFor="lead-email" label="Work Email *" />
                      <TextInput
                        id="lead-email"
                        type="email"
                        required
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>

                    <div>
                      <FieldLabel htmlFor="lead-company" label="Company Name (optional)" />
                      <TextInput
                        id="lead-company"
                        type="text"
                        placeholder="Acme AI"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                      />
                    </div>

                    <div>
                      <FieldLabel htmlFor="lead-role" label="Role (optional)" />
                      <TextInput
                        id="lead-role"
                        type="text"
                        placeholder="CTO, Head of AI, Staff Engineer"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                      />
                    </div>

                    <div>
                      <FieldLabel htmlFor="lead-spend" label="Monthly LLM Spend Band" />
                      <SelectField
                        id="lead-spend"
                        aria-label="Monthly LLM spend band"
                        value={spendBand}
                        onChange={(e) => setSpendBand(e.target.value)}
                      >
                        <option value="<$1k/mo" className="bg-[#121722]">
                          Under $1k/mo
                        </option>
                        <option value="$1k-$5k/mo" className="bg-[#121722]">
                          $1k – $5k/mo
                        </option>
                        <option value="$5k-$25k/mo" className="bg-[#121722]">
                          $5k – $25k/mo
                        </option>
                        <option value="$25k+/mo" className="bg-[#121722]">
                          $25k+/mo
                        </option>
                      </SelectField>
                    </div>

                    <div className="sm:col-span-2 pt-1">
                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        loading={saving}
                        icon={<Mail className="h-4 w-4" aria-hidden="true" />}
                        className="w-full sm:w-auto"
                      >
                        {saving ? "Saving..." : "Email Me My Shareable Report"}
                      </Button>
                      {saveError && (
                        <p role="alert" className="mt-2.5 text-sm text-rose-400">
                          {saveError}
                        </p>
                      )}
                    </div>
                  </form>
                )}
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
