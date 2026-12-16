import { z } from "zod";

export const TaskTypeSchema = z.enum([
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic_multistep",
]);

export const QualityRequirementSchema = z.enum([
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
]);

export const WorkloadLineSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).default("Untitled workload"),
  provider: z.string().min(1),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().positive(),
  avgInputTokens: z.number().int().positive(),
  avgOutputTokens: z.number().int().positive(),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  repeatedPrefixShare: z.number().min(0).max(1), // 0.0 to 1.0
  batchableShare: z.number().min(0).max(1),      // 0.0 to 1.0
  inferredFields: z.array(z.string()).optional(), // Tracks what the LLM guessed
});

export const IntakeResponseSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1).max(10),
  notes: z.string().optional(),
});

export type TaskType = z.infer<typeof TaskTypeSchema>;
export type QualityRequirement = z.infer<typeof QualityRequirementSchema>;
export type WorkloadLine = z.infer<typeof WorkloadLineSchema>;
export type IntakeResponse = z.infer<typeof IntakeResponseSchema>;
