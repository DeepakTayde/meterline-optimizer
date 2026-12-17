import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const mockSingle = vi.fn();
const mockSelect = vi.fn(() => ({ single: mockSingle }));
const mockInsert = vi.fn(() => ({ select: mockSelect }));
const mockFrom = vi.fn(() => ({ insert: mockInsert }));

const mockSendEmail = vi.fn();
const mockCheckIpRateLimit = vi.fn();

vi.mock("@/lib/supabase", () => ({
  getSupabaseAdmin: () => ({ from: mockFrom }),
}));

vi.mock("resend", () => ({
  Resend: class MockResend {
    emails = {
      send: mockSendEmail,
    };
  },
}));

vi.mock("@/lib/rateLimit", () => ({
  checkIpRateLimit: (...args: unknown[]) => mockCheckIpRateLimit(...args),
}));

const VALID_PAYLOAD = {
  email: "cto@example.com",
  companyName: "Acme AI",
  role: "CTO",
  spendBand: "$5k-$25k/mo",
  lines: [
    {
      id: "line-1",
      name: "Support Bot",
      provider: "OpenAI",
      modelId: "gpt-4o",
      requestsPerMonth: 50_000,
      avgInputTokens: 1200,
      avgOutputTokens: 300,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.5,
      batchableShare: 0,
    },
  ],
};

function makeRequest(body: unknown, ip = "127.0.0.1"): NextRequest {
  return new NextRequest("http://localhost:3000/api/reports", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/reports", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCheckIpRateLimit.mockReturnValue({ allowed: true });
    mockSingle.mockResolvedValue({ data: { id: "uuid-123" }, error: null });
    mockSendEmail.mockResolvedValue({ data: { id: "email-1" }, error: null });
    process.env.NEXT_PUBLIC_APP_URL = "https://meterline.vercel.app";
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.RESEND_FROM_EMAIL = "Meterline <onboarding@resend.dev>";
  });

  it("returns 429 when rate limited", async () => {
    mockCheckIpRateLimit.mockReturnValue({ allowed: false, retryAfterSec: 60 });

    const res = await POST(makeRequest(VALID_PAYLOAD));
    expect(res.status).toBe(429);
  });

  it("returns 400 for invalid email or unknown modelId", async () => {
    const badEmailRes = await POST(
      makeRequest({ ...VALID_PAYLOAD, email: "not-an-email" })
    );
    expect(badEmailRes.status).toBe(400);

    const badModelRes = await POST(
      makeRequest({
        ...VALID_PAYLOAD,
        lines: [{ ...VALID_PAYLOAD.lines[0], modelId: "unknown-model" }],
      })
    );
    expect(badModelRes.status).toBe(400);
  });

  it("computes summary server-side, saves to Supabase, sends email, and returns reportUrl", async () => {
    const res = await POST(makeRequest(VALID_PAYLOAD));
    const json = await res.json();

    expect(res.status).toBe(201);
    expect(json).toEqual({
      id: "uuid-123",
      reportUrl: "https://meterline.vercel.app/report/uuid-123",
      emailSent: true,
    });

    expect(mockFrom).toHaveBeenCalledWith("reports");
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "cto@example.com",
        company_name: "Acme AI",
        role: "CTO",
        spend_band: "$5k-$25k/mo",
        workload_lines: VALID_PAYLOAD.lines,
        total_annual_savings: expect.any(Number),
      })
    );
    expect(mockSendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: ["cto@example.com"],
        subject: expect.stringContaining("Save"),
        html: expect.stringContaining("https://meterline.vercel.app/report/uuid-123"),
      })
    );
  });

  it("still returns reportUrl with emailSent=false if Resend fails", async () => {
    mockSendEmail.mockResolvedValue({
      data: null,
      error: { message: "Sandbox recipient restricted" },
    });

    const res = await POST(makeRequest(VALID_PAYLOAD));
    const json = await res.json();

    expect(res.status).toBe(201);
    expect(json).toEqual({
      id: "uuid-123",
      reportUrl: "https://meterline.vercel.app/report/uuid-123",
      emailSent: false,
    });
  });

  it("returns 500 when Supabase insert fails", async () => {
    mockSingle.mockResolvedValue({
      data: null,
      error: { message: "relation public.reports does not exist" },
    });

    const res = await POST(makeRequest(VALID_PAYLOAD));
    expect(res.status).toBe(500);
  });
});
