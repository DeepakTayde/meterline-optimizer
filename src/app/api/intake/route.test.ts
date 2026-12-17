import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const VALID_AI_RESPONSE = {
  lines: [
    {
      id: "line-1",
      name: "Support Bot",
      provider: "OpenAI",
      modelId: "gpt-4o",
      requestsPerMonth: 40_000,
      avgInputTokens: 1200,
      avgOutputTokens: 300,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.6,
      batchableShare: 0,
      inferredFields: ["avgOutputTokens"],
    },
  ],
  notes: "Estimated average output tokens at 300.",
};

function makeRequest(ip: string, text = "Support bot using GPT-4o, 40k/mo"): NextRequest {
  return new NextRequest("http://localhost:3000/api/intake", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify({ text }),
  });
}

describe("POST /api/intake", () => {
  beforeEach(() => {
    process.env.OPENAI_API_KEY = "sk-real-test-key";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: JSON.stringify(VALID_AI_RESPONSE) } }],
        }),
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("allows up to 3 requests per IP and blocks the 4th with 429", async () => {
    const ip = "203.0.113.10";

    for (let i = 1; i <= 3; i += 1) {
      const res = await POST(makeRequest(ip));
      expect(res.status).toBe(200);
    }

    const fourth = await POST(makeRequest(ip));
    expect(fourth.status).toBe(429);
    expect(fourth.headers.get("Retry-After")).toBeTruthy();
    const json = await fourth.json();
    expect(json.error).toContain("3");

    // Different IP still gets its own quota
    const otherIp = await POST(makeRequest("203.0.113.11"));
    expect(otherIp.status).toBe(200);
  });

  it("returns 503 when OPENAI_API_KEY is missing or placeholder", async () => {
    process.env.OPENAI_API_KEY = "sk-...";
    const res = await POST(makeRequest("203.0.113.12"));
    expect(res.status).toBe(503);
  });
});
