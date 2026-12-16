import { describe, expect, it } from "vitest";
import {
  analyzeLine,
  analyzeWorkload,
  calcRawMonthlyCost,
  METERLINE_DISCOUNT,
  ROUTING_EASY_SHARE,
} from "./costEngine";
import { getModelById, MODELS } from "./models";
import { IntakeResponseSchema, WorkloadLine, WorkloadLineSchema } from "./schema";

function makeLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "line-1",
    name: "Support Chat",
    provider: "OpenAI",
    modelId: "gpt-4o",
    requestsPerMonth: 1_000_000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.5,
    batchableShare: 0.4,
    ...overrides,
  };
}

describe("schema validation", () => {
  it("applies default name when omitted and validates valid workload lines", () => {
    const parsed = WorkloadLineSchema.parse({
      id: "w-1",
      provider: "OpenAI",
      modelId: "gpt-4o",
      requestsPerMonth: 1000,
      avgInputTokens: 500,
      avgOutputTokens: 200,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.2,
      batchableShare: 0.1,
    });

    expect(parsed.name).toBe("Untitled workload");
  });

  it("rejects out-of-bounds shares and empty line lists", () => {
    expect(() =>
      WorkloadLineSchema.parse(makeLine({ repeatedPrefixShare: 1.5 }))
    ).toThrow();

    expect(() =>
      WorkloadLineSchema.parse(makeLine({ requestsPerMonth: 0 }))
    ).toThrow();

    expect(() => IntakeResponseSchema.parse({ lines: [] })).toThrow();
  });
});

describe("model catalog", () => {
  it("contains 18 models spanning 6 providers with 3 tiers each", () => {
    expect(MODELS).toHaveLength(18);
    const providers = new Set(MODELS.map((m) => m.provider));
    expect(providers).toEqual(
      new Set(["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"])
    );
  });

  it("retrieves known models and throws on unknown modelId", () => {
    expect(getModelById("gpt-4o").name).toBe("GPT-4o");
    expect(() => getModelById("nonexistent-model")).toThrow(
      "Unknown modelId: nonexistent-model"
    );
  });
});

describe("costEngine", () => {
  it("calculates raw monthly cost accurately", () => {
    const gpt4o = getModelById("gpt-4o");
    expect(calcRawMonthlyCost(gpt4o, 1_000_000, 1000, 500)).toBeCloseTo(7500, 6);
  });

  it("applies the 5-step waterfall sequentially with zero double-counting", () => {
    const result = analyzeLine(makeLine());

    // Baseline: GPT-4o at 1M reqs * (1000 in @ $2.50 + 500 out @ $10) = $7,500
    expect(result.baselineMonthlyCost).toBeCloseTo(7500, 6);
    expect(result.recommendedModel.id).toBe("gpt-4o-mini");

    // 1. Downgrade to GPT-4o mini: $450/mo -> $7,050 savings
    expect(result.savings.downgrade).toBeCloseTo(7050, 6);

    // 2. Caching on GPT-4o mini (50% of 1000 input tokens: $0.15 -> $0.075 per 1M) = $37.50
    expect(result.savings.caching).toBeCloseTo(37.5, 6);

    // 3. Batch on post-caching $412.50 (40% batchable * 50% discount) = $82.50
    expect(result.savings.batch).toBeCloseTo(82.5, 6);

    // 4. Smart routing (40% of diff between $330 and Llama 3.1 8B post-batch $72) = $103.20
    expect(ROUTING_EASY_SHARE).toBe(0.4);
    expect(result.savings.routing).toBeCloseTo(103.2, 6);

    // 5. Meterline 20% committed discount on remaining $226.80 = $45.36
    expect(METERLINE_DISCOUNT).toBe(0.2);
    expect(result.savings.committed).toBeCloseTo(45.36, 6);

    expect(result.optimizedMonthlyCost).toBeCloseTo(181.44, 6);
    expect(result.savings.totalMonthly).toBeCloseTo(7318.56, 6);
    expect(result.savings.totalAnnual).toBeCloseTo(7318.56 * 12, 6);

    const leverSum =
      result.savings.downgrade +
      result.savings.caching +
      result.savings.batch +
      result.savings.routing +
      result.savings.committed;
    expect(leverSum).toBeCloseTo(result.savings.totalMonthly, 6);
  });

  it("respects must_stay_frontier by only recommending tier-3 models", () => {
    const result = analyzeLine(
      makeLine({
        modelId: "claude-3-7-sonnet",
        qualityRequirement: "must_stay_frontier",
        taskType: "code_generation",
      })
    );

    expect(result.recommendedModel.taskTiers.code_generation).toBe(3);
    expect(result.recommendedModel.id).toBe("deepseek-reasoner");
    for (const option of result.topOptions) {
      expect(option.qualityTier).toBe(3);
    }
  });

  it("skips caching when unsupported and skips routing when already on cheapest tier-1 model", () => {
    const result = analyzeLine(
      makeLine({
        provider: "Groq",
        modelId: "llama-3.1-8b-instant",
        qualityRequirement: "cheapest_that_works",
        repeatedPrefixShare: 0.8,
        batchableShare: 0.5,
      })
    );

    expect(result.recommendedModel.id).toBe("llama-3.1-8b-instant");
    expect(result.savings.downgrade).toBe(0);
    expect(result.savings.caching).toBe(0);
    expect(result.savings.routing).toBe(0);
    expect(result.savings.batch).toBeGreaterThan(0);
    expect(result.savings.committed).toBeGreaterThan(0);
  });

  it("skips batch savings when model does not support batch pricing", () => {
    const result = analyzeLine(
      makeLine({
        provider: "DeepSeek",
        modelId: "deepseek-reasoner",
        qualityRequirement: "must_stay_frontier",
        batchableShare: 1.0,
        repeatedPrefixShare: 0,
      })
    );

    expect(result.recommendedModel.id).toBe("deepseek-reasoner");
    expect(result.savings.batch).toBe(0);
  });

  it("aggregates workload savings and assigns ctaMode thresholds accurately", () => {
    const highValue = analyzeWorkload([makeLine()]);
    expect(highValue.ctaMode).toBe("meterline_high_value");
    expect(highValue.totalMonthlySavings).toBeGreaterThanOrEqual(1000);

    const standard = analyzeWorkload([
      makeLine({ requestsPerMonth: 20_000 }), // ~$150 baseline, ~$146 savings
    ]);
    expect(standard.ctaMode).toBe("standard");
    expect(standard.totalMonthlySavings).toBeGreaterThanOrEqual(50);
    expect(standard.totalMonthlySavings).toBeLessThan(1000);

    const alreadyEfficient = analyzeWorkload([
      makeLine({
        provider: "Groq",
        modelId: "llama-3.1-8b-instant",
        qualityRequirement: "cheapest_that_works",
        requestsPerMonth: 10_000,
      }),
    ]);
    expect(alreadyEfficient.ctaMode).toBe("already_efficient");
    expect(alreadyEfficient.totalMonthlySavings).toBeLessThan(50);
  });
});
