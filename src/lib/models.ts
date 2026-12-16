import { TaskType } from "./schema";

export type QualityTier = 1 | 2 | 3; // 1 = Smallest/Cheapest, 2 = Mid-tier, 3 = Frontier

export interface ModelSpec {
  id: string;
  provider: "OpenAI" | "Anthropic" | "Google" | "Mistral" | "DeepSeek" | "Groq";
  name: string;
  tierLabel: "flagship" | "mid-tier" | "smallest";
  inputPer1M: number;       // USD per 1M input tokens
  outputPer1M: number;      // USD per 1M output tokens
  cacheReadPer1M: number | null; // null if prompt caching not supported
  batchDiscount: number;    // e.g., 0.50 for 50% off, 0 if unsupported
  taskTiers: Record<TaskType, QualityTier>;
}

const ALL_3: Record<TaskType, QualityTier> = {
  chat: 3, classification_extraction: 3, summarisation: 3,
  code_generation: 3, rag_qa: 3, agentic_multistep: 3,
};
const ALL_2: Record<TaskType, QualityTier> = {
  chat: 2, classification_extraction: 3, summarisation: 2,
  code_generation: 2, rag_qa: 2, agentic_multistep: 2,
};
const ALL_1: Record<TaskType, QualityTier> = {
  chat: 1, classification_extraction: 2, summarisation: 1,
  code_generation: 1, rag_qa: 1, agentic_multistep: 1,
};

export const MODELS: ModelSpec[] = [
  // OpenAI
  { id: "gpt-4o", provider: "OpenAI", name: "GPT-4o", tierLabel: "flagship", inputPer1M: 2.5, outputPer1M: 10.0, cacheReadPer1M: 1.25, batchDiscount: 0.5, taskTiers: ALL_3 },
  { id: "gpt-4o-mini", provider: "OpenAI", name: "GPT-4o mini", tierLabel: "mid-tier", inputPer1M: 0.15, outputPer1M: 0.6, cacheReadPer1M: 0.075, batchDiscount: 0.5, taskTiers: ALL_2 },
  { id: "gpt-4.1-nano", provider: "OpenAI", name: "GPT-4.1 nano", tierLabel: "smallest", inputPer1M: 0.1, outputPer1M: 0.4, cacheReadPer1M: 0.025, batchDiscount: 0.5, taskTiers: ALL_1 },

  // Anthropic
  { id: "claude-3-7-sonnet", provider: "Anthropic", name: "Claude 3.7 Sonnet", tierLabel: "flagship", inputPer1M: 3.0, outputPer1M: 15.0, cacheReadPer1M: 0.3, batchDiscount: 0.5, taskTiers: ALL_3 },
  { id: "claude-3-5-sonnet", provider: "Anthropic", name: "Claude 3.5 Sonnet", tierLabel: "mid-tier", inputPer1M: 3.0, outputPer1M: 15.0, cacheReadPer1M: 0.3, batchDiscount: 0.5, taskTiers: ALL_2 },
  { id: "claude-3-5-haiku", provider: "Anthropic", name: "Claude 3.5 Haiku", tierLabel: "smallest", inputPer1M: 0.8, outputPer1M: 4.0, cacheReadPer1M: 0.08, batchDiscount: 0.5, taskTiers: ALL_1 },

  // Google (Gemini)
  { id: "gemini-2.5-pro", provider: "Google", name: "Gemini 2.5 Pro", tierLabel: "flagship", inputPer1M: 1.25, outputPer1M: 10.0, cacheReadPer1M: 0.3125, batchDiscount: 0.5, taskTiers: ALL_3 },
  { id: "gemini-2.5-flash", provider: "Google", name: "Gemini 2.5 Flash", tierLabel: "mid-tier", inputPer1M: 0.15, outputPer1M: 0.6, cacheReadPer1M: 0.0375, batchDiscount: 0.5, taskTiers: ALL_2 },
  { id: "gemini-2.0-flash-lite", provider: "Google", name: "Gemini 2.0 Flash-Lite", tierLabel: "smallest", inputPer1M: 0.075, outputPer1M: 0.3, cacheReadPer1M: null, batchDiscount: 0.5, taskTiers: ALL_1 },

  // Mistral
  { id: "mistral-large-latest", provider: "Mistral", name: "Mistral Large", tierLabel: "flagship", inputPer1M: 2.0, outputPer1M: 6.0, cacheReadPer1M: null, batchDiscount: 0.5, taskTiers: ALL_3 },
  { id: "mistral-medium-latest", provider: "Mistral", name: "Mistral Medium", tierLabel: "mid-tier", inputPer1M: 0.4, outputPer1M: 2.0, cacheReadPer1M: null, batchDiscount: 0.5, taskTiers: ALL_2 },
  { id: "mistral-small-latest", provider: "Mistral", name: "Mistral Small", tierLabel: "smallest", inputPer1M: 0.1, outputPer1M: 0.3, cacheReadPer1M: null, batchDiscount: 0.5, taskTiers: ALL_1 },

  // DeepSeek
  { id: "deepseek-reasoner", provider: "DeepSeek", name: "DeepSeek R1", tierLabel: "flagship", inputPer1M: 0.55, outputPer1M: 2.19, cacheReadPer1M: 0.14, batchDiscount: 0, taskTiers: ALL_3 },
  { id: "deepseek-chat", provider: "DeepSeek", name: "DeepSeek V3", tierLabel: "mid-tier", inputPer1M: 0.27, outputPer1M: 1.1, cacheReadPer1M: 0.07, batchDiscount: 0, taskTiers: ALL_2 },
  { id: "deepseek-chat-lite", provider: "DeepSeek", name: "DeepSeek V3 (Off-peak)", tierLabel: "smallest", inputPer1M: 0.135, outputPer1M: 0.55, cacheReadPer1M: 0.035, batchDiscount: 0, taskTiers: ALL_1 },

  // Hosted Open-Weight (Groq)
  { id: "llama-3.3-70b-versatile", provider: "Groq", name: "Llama 3.3 70B (Groq)", tierLabel: "flagship", inputPer1M: 0.59, outputPer1M: 0.79, cacheReadPer1M: null, batchDiscount: 0.5, taskTiers: ALL_2 },
  { id: "llama-3.1-8b-instant", provider: "Groq", name: "Llama 3.1 8B (Groq)", tierLabel: "mid-tier", inputPer1M: 0.05, outputPer1M: 0.08, cacheReadPer1M: null, batchDiscount: 0.5, taskTiers: ALL_1 },
  { id: "gemma2-9b-it", provider: "Groq", name: "Gemma 2 9B (Groq)", tierLabel: "smallest", inputPer1M: 0.2, outputPer1M: 0.2, cacheReadPer1M: null, batchDiscount: 0.5, taskTiers: ALL_1 },
];

export function getModelById(id: string): ModelSpec {
  const found = MODELS.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown modelId: ${id}`);
  return found;
}
