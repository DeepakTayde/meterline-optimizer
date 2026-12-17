import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { analyzeWorkload } from "@/lib/costEngine";
import { checkIpRateLimit } from "@/lib/rateLimit";
import { WorkloadLineSchema } from "@/lib/schema";
import { getSupabaseAdmin } from "@/lib/supabase";

const CreateReportRequestSchema = z.object({
  email: z.string().trim().email("Please enter a valid work email.").max(254),
  companyName: z.string().trim().max(120).optional().default(""),
  role: z.string().trim().max(120).optional().default(""),
  spendBand: z.string().trim().max(60).optional().default(""),
  lines: z.array(WorkloadLineSchema).min(1).max(10),
});

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatUsd(amount: number): string {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rate = checkIpRateLimit(`reports:${ip}`, 10, 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CreateReportRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid report payload." },
      { status: 400 }
    );
  }

  const { email, companyName, role, spendBand, lines } = parsed.data;

  let summary;
  try {
    summary = analyzeWorkload(lines);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid workload model.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  let reportId: string;
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("reports")
      .insert({
        email,
        company_name: companyName || null,
        role: role || null,
        spend_band: spendBand || null,
        workload_lines: lines,
        summary,
        total_annual_savings: summary.totalAnnualSavings,
      })
      .select("id")
      .single();

    if (error || !data?.id) {
      console.error("Supabase insert failed:", error);
      return NextResponse.json(
        { error: "Failed to save report to database." },
        { status: 500 }
      );
    }

    reportId = String(data.id);
  } catch (err) {
    console.error("Supabase client error:", err);
    return NextResponse.json(
      { error: "Report storage is not configured." },
      { status: 500 }
    );
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "") || req.nextUrl.origin;
  const reportUrl = `${baseUrl}/report/${reportId}`;

  let emailSent = false;
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const from =
        process.env.RESEND_FROM_EMAIL?.trim() || "Meterline <onboarding@resend.dev>";
      const annualSavings = formatUsd(summary.totalAnnualSavings);
      const monthlySavings = formatUsd(summary.totalMonthlySavings);
      const safeReportUrl = escapeHtml(reportUrl);
      const greeting = companyName
        ? `Your LLM cost optimization audit for <strong>${escapeHtml(companyName)}</strong> is ready.`
        : "Your LLM cost optimization audit is ready.";

      const { error: emailError } = await resend.emails.send({
        from,
        to: [email],
        subject: `Your Meterline LLM Cost Audit: Save ${annualSavings}/year`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a;">
            <p style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #4f46e5;">Meterline Free Audit</p>
            <h1 style="font-size: 24px; margin: 8px 0 12px;">Save ${escapeHtml(annualSavings)}/year (${escapeHtml(monthlySavings)}/mo)</h1>
            <p style="font-size: 15px; line-height: 1.5; color: #334155;">${greeting}</p>
            <p style="font-size: 15px; line-height: 1.5; color: #334155;">
              Share this permanent link with your team—your email and company name are stripped from the public view:
            </p>
            <p style="margin: 24px 0;">
              <a href="${safeReportUrl}" style="display: inline-block; background: #4f46e5; color: #ffffff; text-decoration: none; font-weight: 600; padding: 12px 20px; border-radius: 8px;">
                View Shareable Report
              </a>
            </p>
            <p style="font-size: 13px; color: #64748b; word-break: break-all;">${safeReportUrl}</p>
          </div>
        `,
      });

      if (emailError) {
        console.error("Resend email error:", emailError);
      } else {
        emailSent = true;
      }
    } catch (err) {
      console.error("Resend client error:", err);
    }
  }

  return NextResponse.json(
    { id: reportId, reportUrl, emailSent },
    { status: 201 }
  );
}
