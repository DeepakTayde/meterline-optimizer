import { NextRequest, NextResponse } from "next/server";
import { IntakeResponseSchema } from "@/lib/schema";
import { MODELS } from "@/lib/models";
import {
  checkDailyLlmCap,
  checkIpRateLimit,
  INTAKE_MAX_USES_PER_IP,
  INTAKE_WINDOW_MS,
} from "@/lib/rateLimit";

const MAX_INPUT_CHARS = 1500;

const SYSTEM_PROMPT = `You extract LLM API workloads from plain-English descriptions into strict JSON.
Return ONLY a JSON object matching this exact structure:
{
  "lines": [
    {
      "id": "line-1",
      "name": "Short label",
      "provider": "OpenAI" | "Anthropic" | "Google" | "Mistral" | "DeepSeek" | "Groq",
      "modelId": "<must be one of the valid IDs below>",
      "requestsPerMonth": integer > 0,
      "avgInputTokens": integer > 0,
      "avgOutputTokens": integer > 0,
      "taskType": "chat" | "classification_extraction" | "summarisation" | "code_generation" | "rag_qa" | "agentic_multistep",
      "qualityRequirement": "must_stay_frontier" | "good_enough" | "cheapest_that_works",
      "repeatedPrefixShare": number between 0 and 1,
      "batchableShare": number between 0 and 1,
      "inferredFields": ["array of field names you had to estimate because the user didn't state them"]
    }
  ],
  "notes": "1-sentence summary of assumptions made"
}

Valid modelIds: ${MODELS.map((m) => `${m.id} (${m.provider})`).join(", ")}.
If the user mentions "GPT-4" or "GPT-4-class", use "gpt-4o". If they mention "nightly" or "offline", set batchableShare to 0.8 or 1.0. If they mention "long system prompt", set repeatedPrefixShare to 0.6.`;

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown";
  const rate = checkIpRateLimit(
    `intake:${ip}`,
    INTAKE_MAX_USES_PER_IP,
    INTAKE_WINDOW_MS
  );
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Limit of ${INTAKE_MAX_USES_PER_IP} AI autofill requests reached. Please use the manual form below.`,
      },
      {
        status: 429,
        headers: rate.retryAfterSec
          ? { "Retry-After": String(rate.retryAfterSec) }
          : undefined,
      }
    );
  }

  let body: { text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const text = body.text?.trim() || "";
  if (!text || text.length > MAX_INPUT_CHARS) {
    return NextResponse.json(
      { error: `Description must be between 1 and ${MAX_INPUT_CHARS} characters.` },
      { status: 400 }
    );
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey || apiKey === "sk-..." || !checkDailyLlmCap()) {
    return NextResponse.json(
      { error: "AI intake is temporarily unavailable. Please fill out the form manually." },
      { status: 503 }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.1,
        max_tokens: 900,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: text },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`LLM API returned ${res.status}`);
    }

    const data = await res.json();
    const rawContent = data.choices?.[0]?.message?.content;
    const parsedJson = JSON.parse(rawContent);
    const validated = IntakeResponseSchema.safeParse(parsedJson);

    if (!validated.success) {
      return NextResponse.json(
        { error: "AI returned an invalid structure. Please use the manual form.", fallback: true },
        { status: 422 }
      );
    }

    return NextResponse.json(validated.data);
  } catch {
    return NextResponse.json(
      { error: "AI intake timed out or failed. You can enter your workload manually below.", fallback: true },
      { status: 502 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
