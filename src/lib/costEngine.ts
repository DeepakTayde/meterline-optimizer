import { getModelById, MODELS, ModelSpec, QualityTier } from "./models";
import { QualityRequirement, WorkloadLine } from "./schema";

export const ROUTING_EASY_SHARE = 0.4; // 40% of requests assumed routable to a small model
export const METERLINE_DISCOUNT = 0.2; // 20% committed capacity discount

export interface ModelOption {
  model: ModelSpec;
  monthlyCost: number;
  qualityTier: QualityTier;
  tradeoff: string;
}

export interface LineResult {
  lineId: string;
  name: string;
  currentModel: ModelSpec;
  recommendedModel: ModelSpec;
  baselineMonthlyCost: number;
  optimizedMonthlyCost: number;
  savings: {
    downgrade: number;
    caching: number;
    batch: number;
    routing: number;
    committed: number;
    totalMonthly: number;
    totalAnnual: number;
  };
  reason: string;
  topOptions: ModelOption[];
}

export interface ReportSummary {
  lines: LineResult[];
  totalCurrentMonthly: number;
  totalOptimizedMonthly: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  leverTotals: {
    downgrade: number;
    caching: number;
    batch: number;
    routing: number;
    committed: number;
  };
  ctaMode: "meterline_high_value" | "standard" | "already_efficient";
}

function minRequiredTier(req: QualityRequirement): QualityTier {
  if (req === "must_stay_frontier") return 3;
  if (req === "good_enough") return 2;
  return 1;
}

export function calcRawMonthlyCost(
  model: ModelSpec,
  requests: number,
  inputTokens: number,
  outputTokens: number
): number {
  const inputCost = (requests * inputTokens * model.inputPer1M) / 1_000_000;
  const outputCost = (requests * outputTokens * model.outputPer1M) / 1_000_000;
  return inputCost + outputCost;
}

export function analyzeLine(line: WorkloadLine): LineResult {
  const currentModel = getModelById(line.modelId);
  const reqTier = minRequiredTier(line.qualityRequirement);

  const baselineMonthlyCost = calcRawMonthlyCost(
    currentModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  // Eligible models sorted by raw monthly cost ascending
  const eligible = MODELS.filter((m) => m.taskTiers[line.taskType] >= reqTier)
    .map((m) => ({
      model: m,
      monthlyCost: calcRawMonthlyCost(m, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens),
      qualityTier: m.taskTiers[line.taskType],
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  const bestCandidate = eligible[0];
  const shouldDowngrade = bestCandidate && bestCandidate.monthlyCost < baselineMonthlyCost;
  const targetModel = shouldDowngrade ? bestCandidate.model : currentModel;
  const postDowngradeCost = shouldDowngrade ? bestCandidate.monthlyCost : baselineMonthlyCost;

  // 1. Downgrade savings
  const downgradeSavings = Math.max(0, baselineMonthlyCost - postDowngradeCost);

  // 2. Prompt caching (applied ONLY to targetModel)
  let cachingSavings = 0;
  if (targetModel.cacheReadPer1M !== null && line.repeatedPrefixShare > 0) {
    const repeatedInputTokens = line.avgInputTokens * line.repeatedPrefixShare;
    const fullPrefixCost = (line.requestsPerMonth * repeatedInputTokens * targetModel.inputPer1M) / 1_000_000;
    const cachedPrefixCost = (line.requestsPerMonth * repeatedInputTokens * targetModel.cacheReadPer1M) / 1_000_000;
    cachingSavings = Math.max(0, fullPrefixCost - cachedPrefixCost);
  }
  const postCachingCost = Math.max(0, postDowngradeCost - cachingSavings);

  // 3. Batch pricing (applied to postCachingCost)
  const batchSavings =
    targetModel.batchDiscount > 0 && line.batchableShare > 0
      ? postCachingCost * line.batchableShare * targetModel.batchDiscount
      : 0;
  const postBatchCost = Math.max(0, postCachingCost - batchSavings);

  // 4. Smart routing (route 40% of easy requests to cheapest tier-1 model if targetModel isn't already cheapest)
  const cheapestOverall = [...MODELS].sort(
    (a, b) =>
      calcRawMonthlyCost(a, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens) -
      calcRawMonthlyCost(b, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens)
  )[0];

  let routingSavings = 0;
  if (targetModel.id !== cheapestOverall.id && targetModel.taskTiers[line.taskType] > 1) {
    const smallRawCost = calcRawMonthlyCost(
      cheapestOverall,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.avgOutputTokens
    );
    const smallPostBatch = smallRawCost * (1 - line.batchableShare * cheapestOverall.batchDiscount);
    if (smallPostBatch < postBatchCost) {
      routingSavings = (postBatchCost - smallPostBatch) * ROUTING_EASY_SHARE;
    }
  }
  const postRoutingCost = Math.max(0, postBatchCost - routingSavings);

  // 5. Meterline committed capacity (20% off remaining spend)
  const committedSavings = postRoutingCost * METERLINE_DISCOUNT;
  const optimizedMonthlyCost = Math.max(0, postRoutingCost - committedSavings);

  const totalMonthly = baselineMonthlyCost - optimizedMonthlyCost;

  const topOptions: ModelOption[] = eligible.slice(0, 3).map((opt, idx) => ({
    ...opt,
    tradeoff:
      idx === 0
        ? "Lowest cost meeting your quality bar"
        : opt.model.provider === currentModel.provider
        ? "Same provider — lowest migration friction"
        : "Strong alternative with different latency/context profile",
  }));

  const reason = shouldDowngrade
    ? `Switch from ${currentModel.name} to ${targetModel.name} to meet your "${line.qualityRequirement.replaceAll("_", " ")}" bar at a lower per-token rate.`
    : `${currentModel.name} is already the most cost-effective choice for your quality bar; savings come from pricing levers.`;

  return {
    lineId: line.id,
    name: line.name,
    currentModel,
    recommendedModel: targetModel,
    baselineMonthlyCost,
    optimizedMonthlyCost,
    savings: {
      downgrade: downgradeSavings,
      caching: cachingSavings,
      batch: batchSavings,
      routing: routingSavings,
      committed: committedSavings,
      totalMonthly,
      totalAnnual: totalMonthly * 12,
    },
    reason,
    topOptions,
  };
}

export function analyzeWorkload(lines: WorkloadLine[]): ReportSummary {
  const results = lines.map(analyzeLine);

  const totalCurrentMonthly = results.reduce((s, r) => s + r.baselineMonthlyCost, 0);
  const totalOptimizedMonthly = results.reduce((s, r) => s + r.optimizedMonthlyCost, 0);
  const totalMonthlySavings = totalCurrentMonthly - totalOptimizedMonthly;

  const leverTotals = results.reduce(
    (acc, r) => ({
      downgrade: acc.downgrade + r.savings.downgrade,
      caching: acc.caching + r.savings.caching,
      batch: acc.batch + r.savings.batch,
      routing: acc.routing + r.savings.routing,
      committed: acc.committed + r.savings.committed,
    }),
    { downgrade: 0, caching: 0, batch: 0, routing: 0, committed: 0 }
  );

  const ctaMode =
    totalMonthlySavings >= 1000
      ? "meterline_high_value"
      : totalMonthlySavings < 50
      ? "already_efficient"
      : "standard";

  return {
    lines: results,
    totalCurrentMonthly,
    totalOptimizedMonthly,
    totalMonthlySavings,
    totalAnnualSavings: totalMonthlySavings * 12,
    leverTotals,
    ctaMode,
  };
}
