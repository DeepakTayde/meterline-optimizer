"use client";

import { AlertCircle, CheckCircle2, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface AiWorkloadAssistantProps {
  plainText: string;
  onChangeText: (value: string) => void;
  onParse: () => void;
  loading: boolean;
  error: string | null;
  notes: string | null;
}

export function AiWorkloadAssistant({
  plainText,
  onChangeText,
  onParse,
  loading,
  error,
  notes,
}: AiWorkloadAssistantProps) {
  return (
    <Card variant="accent" className="relative overflow-hidden p-5 sm:p-6">
      {/* Restrained top-right purple ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-[#765CFF]/15 blur-3xl"
      />

      <div className="relative space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#765CFF]/35 bg-[#765CFF]/15 text-[#9B8AFF]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold tracking-[-0.01em] text-[#F5F7FC]">
                Describe your AI workload
              </h2>
              <p className="mt-0.5 text-sm text-[#929BAD]">
                Let AI translate your workload into optimized configuration values.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#171E2B] px-2.5 py-1 text-[11px] font-medium text-[#929BAD]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#28C997]" aria-hidden="true" />
            Deterministic math engine
          </span>
        </div>

        <div>
          <label htmlFor="plain-intake" className="sr-only">
            Describe your AI workload in plain English
          </label>
          <textarea
            id="plain-intake"
            rows={4}
            maxLength={1500}
            value={plainText}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder='e.g. We run a customer support bot using GPT-4o with 50,000 conversations per month, 1,200 input tokens, and 300 output tokens per request...'
            className="w-full resize-y rounded-xl border border-white/[0.09] bg-[#0D1119] p-3.5 text-sm leading-relaxed text-[#F5F7FC] placeholder:text-[#929BAD]/55 transition-colors duration-150 hover:border-white/[0.16] focus:border-[#765CFF] focus:outline-none focus:ring-2 focus:ring-[#765CFF]/25"
          />

          <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-xs tabular-nums text-[#929BAD]">
              {plainText.length} / 1,500 chars
            </p>

            <Button
              type="button"
              variant="primary"
              size="md"
              loading={loading}
              disabled={!plainText.trim()}
              onClick={onParse}
              icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
              className="w-full sm:w-auto"
            >
              {loading ? "Extracting..." : "Auto-Fill with AI"}
            </Button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {notes && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#765CFF]/30 bg-[#765CFF]/10 px-3.5 py-2.5 text-sm text-[#F5F7FC]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9B8AFF]" aria-hidden="true" />
            <span>{notes}</span>
          </div>
        )}
      </div>
    </Card>
  );
}
