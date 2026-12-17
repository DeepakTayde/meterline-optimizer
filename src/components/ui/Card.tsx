import type { HTMLAttributes, ReactNode } from "react";

type CardVariant = "default" | "elevated" | "accent" | "success";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default:
    "border-white/[0.09] bg-[#121722] shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset,0_12px_32px_-16px_rgba(0,0,0,0.75)]",
  elevated:
    "border-white/[0.11] bg-[#171E2B] shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_16px_36px_-18px_rgba(0,0,0,0.8)]",
  accent:
    "border-[#765CFF]/30 bg-[#121722] shadow-[0_0_0_1px_rgba(118,92,255,0.12),0_20px_48px_-24px_rgba(118,92,255,0.35)]",
  success:
    "border-[#28C997]/35 bg-gradient-to-b from-[#28C997]/[0.09] to-[#121722] shadow-[0_0_0_1px_rgba(40,201,151,0.12),0_20px_44px_-24px_rgba(40,201,151,0.35)]",
};

/**
 * Surface container with consistent dark-mode elevation, border, and radius.
 */
export function Card({
  variant = "default",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border transition-colors duration-200 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
