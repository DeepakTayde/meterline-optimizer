import { ImageResponse } from "next/og";
import { getSupabaseAdmin } from "@/lib/supabase";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("reports")
    .select("total_annual_savings")
    .eq("id", id)
    .single();

  const savings = data
    ? `$${Math.round(Number(data.total_annual_savings)).toLocaleString("en-US")}`
    : "$0";

  return new ImageResponse(
    (
      <div
        style={{
          background: "#0f172a",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 28, color: "#818cf8", fontWeight: 700, marginBottom: 16 }}>
          METERLINE • LLM COST OPTIMIZER
        </div>
        <div style={{ fontSize: 44, color: "#cbd5e1", marginBottom: 12 }}>
          Estimated Annual API Savings
        </div>
        <div style={{ fontSize: 112, fontWeight: 900, color: "#34d399", lineHeight: 1.1 }}>
          {savings}/yr
        </div>
        <div style={{ fontSize: 26, color: "#94a3b8", marginTop: 32 }}>
          Model Downgrade • Prompt Caching • Batch Pricing • Smart Routing
        </div>
      </div>
    ),
    { ...size }
  );
}
