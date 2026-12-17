import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Meterline — Frontier LLM API Cost Optimizer",
  description:
    "Calculate exact monthly LLM API savings from model downgrades, prompt caching, batch pricing, and smart routing.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-[#090B10] text-[#F5F7FC] selection:bg-[#765CFF]/30 selection:text-[#F5F7FC]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
