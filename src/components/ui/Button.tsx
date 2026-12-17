import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "success" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#765CFF] text-[#F5F7FC] border border-[#9B8AFF]/40 shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_8px_24px_-8px_rgba(118,92,255,0.65)] hover:bg-[#846DFF] hover:shadow-[0_1px_0_0_rgba(255,255,255,0.22)_inset,0_10px_28px_-6px_rgba(118,92,255,0.75)] focus-visible:ring-[#9B8AFF]/50",
  secondary:
    "bg-[#171E2B] text-[#F5F7FC] border border-white/[0.11] hover:bg-[#1D2636] hover:border-white/[0.18] focus-visible:ring-white/25",
  success:
    "bg-[#28C997] text-[#090B10] border border-[#28C997]/60 font-semibold shadow-[0_8px_24px_-8px_rgba(40,201,151,0.5)] hover:bg-[#35D7A4] focus-visible:ring-[#28C997]/50",
  ghost:
    "bg-transparent text-[#929BAD] border border-transparent hover:bg-white/[0.05] hover:text-[#F5F7FC] focus-visible:ring-white/20",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
  md: "h-10 px-4 text-sm rounded-xl gap-2",
  lg: "h-11 px-5 text-sm rounded-xl gap-2",
};

/**
 * Accessible SaaS action button with consistent sizing, focus ring, and loading state.
 */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  icon,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-medium tracking-[-0.01em] transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-45 cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        icon && <span className="shrink-0">{icon}</span>
      )}
      <span>{children}</span>
    </button>
  );
}
