"use client";

import { Cpu, Sparkles, Trash2 } from "lucide-react";
import { MODELS } from "@/lib/models";
import { QualityRequirement, TaskType, WorkloadLine } from "@/lib/schema";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  FieldLabel,
  RangeSlider,
  SelectField,
  TextInput,
} from "@/components/ui/FormControls";

interface WorkloadCardProps {
  line: WorkloadLine;
  index: number;
  canRemove: boolean;
  onUpdate: (index: number, patch: Partial<WorkloadLine>) => void;
  onRemove: (index: number) => void;
}

export function WorkloadCard({
  line,
  index,
  canRemove,
  onUpdate,
  onRemove,
}: WorkloadCardProps) {
  const modelInputId = `model-${line.id}`;
  const taskInputId = `task-${line.id}`;
  const qualityInputId = `quality-${line.id}`;
  const reqInputId = `requests-${line.id}`;
  const inTokensId = `in-tokens-${line.id}`;
  const outTokensId = `out-tokens-${line.id}`;
  const cachingId = `caching-${line.id}`;
  const batchId = `batch-${line.id}`;

  const requestsInvalid = !Number.isFinite(line.requestsPerMonth) || line.requestsPerMonth < 1;
  const inTokensInvalid = !Number.isFinite(line.avgInputTokens) || line.avgInputTokens < 1;
  const outTokensInvalid = !Number.isFinite(line.avgOutputTokens) || line.avgOutputTokens < 1;

  return (
    <Card className="p-5 sm:p-6 space-y-6">
      {/* Workload Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] bg-[#171E2B] text-[#9B8AFF]">
            <Cpu className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="rounded-md border border-white/[0.08] bg-[#171E2B] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#929BAD]">
                Workload #{index + 1}
              </span>
              <span className="text-xs text-[#929BAD] hidden sm:inline">
                Configure model, usage, and optimization levers
              </span>
            </div>
            <input
              aria-label="Workload name"
              value={line.name}
              onChange={(e) => onUpdate(index, { name: e.target.value })}
              placeholder="Untitled workload"
              className="mt-1 w-full rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 -ml-1.5 text-base font-semibold text-[#F5F7FC] transition-colors hover:border-white/[0.09] focus:border-[#765CFF] focus:bg-[#0D1119] focus:outline-none"
            />
          </div>
        </div>

        {canRemove && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onRemove(index)}
            icon={<Trash2 className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />}
            className="text-rose-300 hover:bg-rose-500/10 hover:text-rose-200"
          >
            Remove
          </Button>
        )}
      </div>

      {/* AI Inferred Banner */}
      {line.inferredFields && line.inferredFields.length > 0 && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3.5 py-2.5 text-xs text-amber-200">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
          <span>
            <strong className="font-semibold">AI inferred:</strong>{" "}
            {line.inferredFields.join(", ")} — please review before calculating.
          </span>
        </div>
      )}

      {/* 3-Column Configuration Grid (2-col on tablet, 1-col on mobile) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <FieldLabel htmlFor={modelInputId} label="Current Model" />
          <SelectField
            id={modelInputId}
            value={line.modelId}
            onChange={(e) => {
              const m = MODELS.find((x) => x.id === e.target.value);
              if (m) onUpdate(index, { modelId: m.id, provider: m.provider });
            }}
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id} className="bg-[#121722] text-[#F5F7FC]">
                {m.provider} — {m.name}
              </option>
            ))}
          </SelectField>
        </div>

        <div>
          <FieldLabel htmlFor={taskInputId} label="Task Type" />
          <SelectField
            id={taskInputId}
            value={line.taskType}
            onChange={(e) => onUpdate(index, { taskType: e.target.value as TaskType })}
          >
            <option value="chat" className="bg-[#121722] text-[#F5F7FC]">
              Chat / Assistant
            </option>
            <option value="classification_extraction" className="bg-[#121722] text-[#F5F7FC]">
              Classification / Extraction
            </option>
            <option value="summarisation" className="bg-[#121722] text-[#F5F7FC]">
              Summarisation
            </option>
            <option value="code_generation" className="bg-[#121722] text-[#F5F7FC]">
              Code Generation
            </option>
            <option value="rag_qa" className="bg-[#121722] text-[#F5F7FC]">
              RAG / Q&amp;A
            </option>
            <option value="agentic_multistep" className="bg-[#121722] text-[#F5F7FC]">
              Agentic / Multi-step
            </option>
          </SelectField>
        </div>

        <div>
          <FieldLabel
            htmlFor={qualityInputId}
            label="Quality Requirement"
            tooltip="Sets the minimum capability tier allowed when recommending a cheaper model."
          />
          <SelectField
            id={qualityInputId}
            value={line.qualityRequirement}
            onChange={(e) =>
              onUpdate(index, { qualityRequirement: e.target.value as QualityRequirement })
            }
          >
            <option value="must_stay_frontier" className="bg-[#121722] text-[#F5F7FC]">
              Must stay frontier
            </option>
            <option value="good_enough" className="bg-[#121722] text-[#F5F7FC]">
              Good enough is fine
            </option>
            <option value="cheapest_that_works" className="bg-[#121722] text-[#F5F7FC]">
              Cheapest that works
            </option>
          </SelectField>
        </div>

        <div>
          <FieldLabel htmlFor={reqInputId} label="Requests / Month" />
          <TextInput
            id={reqInputId}
            type="number"
            min={1}
            required
            value={line.requestsPerMonth}
            onChange={(e) => onUpdate(index, { requestsPerMonth: Number(e.target.value) })}
            error={requestsInvalid ? "Enter at least 1 request per month." : undefined}
            className="font-mono tabular-nums"
          />
        </div>

        <div>
          <FieldLabel
            htmlFor={inTokensId}
            label="Average Input Tokens"
            tooltip="Average prompt tokens sent per request (system prompt + context + user input)."
          />
          <TextInput
            id={inTokensId}
            type="number"
            min={1}
            required
            value={line.avgInputTokens}
            onChange={(e) => onUpdate(index, { avgInputTokens: Number(e.target.value) })}
            error={inTokensInvalid ? "Enter at least 1 input token." : undefined}
            className="font-mono tabular-nums"
          />
        </div>

        <div>
          <FieldLabel
            htmlFor={outTokensId}
            label="Average Output Tokens"
            tooltip="Average completion tokens generated by the model per request."
          />
          <TextInput
            id={outTokensId}
            type="number"
            min={1}
            required
            value={line.avgOutputTokens}
            onChange={(e) => onUpdate(index, { avgOutputTokens: Number(e.target.value) })}
            error={outTokensInvalid ? "Enter at least 1 output token." : undefined}
            className="font-mono tabular-nums"
          />
        </div>
      </div>

      {/* Optimization Controls (2-column on desktop) */}
      <div className="border-t border-white/[0.08] pt-5">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#929BAD]">
            Optimization Controls
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <RangeSlider
            id={cachingId}
            label="Repeated Prefix (Caching)"
            tooltip="Share of input tokens that stay identical across calls (e.g. system prompt, few-shot examples, tool schemas)."
            valuePercent={Math.round(line.repeatedPrefixShare * 100)}
            hint="Prompt cache hit ratio"
            onChangePercent={(pct) => onUpdate(index, { repeatedPrefixShare: pct / 100 })}
          />
          <RangeSlider
            id={batchId}
            label="Can Wait 24h (Batching)"
            tooltip="Share of requests that can run asynchronously via provider Batch APIs (up to 50% off)."
            valuePercent={Math.round(line.batchableShare * 100)}
            hint="Async batch eligible"
            onChangePercent={(pct) => onUpdate(index, { batchableShare: pct / 100 })}
          />
        </div>
      </div>
    </Card>
  );
}
