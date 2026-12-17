import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import { ChevronDown, Info } from "lucide-react";

interface FieldLabelProps {
  htmlFor: string;
  label: string;
  tooltip?: string;
}

export function FieldLabel({ htmlFor, label, tooltip }: FieldLabelProps) {
  return (
    <div className="flex items-center justify-between gap-2 mb-1.5">
      <label
        htmlFor={htmlFor}
        className="text-xs font-medium tracking-wide text-[#929BAD]"
      >
        {label}
      </label>
      {tooltip && (
        <span className="group relative inline-flex items-center">
          <button
            type="button"
            aria-label={`About ${label}`}
            className="text-[#929BAD]/70 hover:text-[#9B8AFF] focus-visible:outline-none focus-visible:text-[#9B8AFF] transition-colors"
          >
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span
            role="tooltip"
            className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 w-56 rounded-lg border border-white/[0.12] bg-[#171E2B] px-3 py-2 text-[11px] leading-relaxed text-[#F5F7FC] opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
          >
            {tooltip}
          </span>
        </span>
      )}
    </div>
  );
}

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

const INPUT_BASE =
  "h-11 w-full rounded-xl border bg-[#0D1119] px-3.5 text-sm text-[#F5F7FC] placeholder:text-[#929BAD]/55 transition-colors duration-150 focus:outline-none focus:ring-2";

export function TextInput({
  error,
  className = "",
  ...props
}: TextInputProps) {
  const borderClass = error
    ? "border-rose-500/60 focus:border-rose-400 focus:ring-rose-500/25"
    : "border-white/[0.09] hover:border-white/[0.16] focus:border-[#765CFF] focus:ring-[#765CFF]/25";

  return (
    <div>
      <input className={`${INPUT_BASE} ${borderClass} ${className}`} {...props} />
      {error && <p className="mt-1 text-xs text-rose-400">{error}</p>}
    </div>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  children: React.ReactNode;
}

export function SelectField({
  className = "",
  children,
  ...props
}: SelectFieldProps) {
  return (
    <div className="relative">
      <select
        className={`${INPUT_BASE} appearance-none pr-9 border-white/[0.09] hover:border-white/[0.16] focus:border-[#765CFF] focus:ring-[#765CFF]/25 cursor-pointer ${className}`}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#929BAD]"
        aria-hidden="true"
      />
    </div>
  );
}

interface RangeSliderProps {
  id: string;
  label: string;
  tooltip?: string;
  valuePercent: number;
  hint?: string;
  onChangePercent: (percent: number) => void;
}

export function RangeSlider({
  id,
  label,
  tooltip,
  valuePercent,
  hint,
  onChangePercent,
}: RangeSliderProps) {
  const clamped = Math.min(100, Math.max(0, valuePercent));
  const trackStyle = {
    background: `linear-gradient(to right, #765CFF 0%, #9B8AFF ${clamped}%, #171E2B ${clamped}%, #171E2B 100%)`,
  };

  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#0D1119]/70 p-4 transition-colors hover:border-white/[0.12]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <label htmlFor={id} className="text-xs font-medium text-[#F5F7FC]">
            {label}
          </label>
          {tooltip && (
            <span className="group relative inline-flex items-center">
              <button
                type="button"
                aria-label={`About ${label}`}
                className="text-[#929BAD]/70 hover:text-[#9B8AFF] focus-visible:outline-none focus-visible:text-[#9B8AFF] transition-colors"
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 w-56 rounded-lg border border-white/[0.12] bg-[#171E2B] px-3 py-2 text-[11px] leading-relaxed text-[#F5F7FC] opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
              >
                {tooltip}
              </span>
            </span>
          )}
        </div>
        <span className="rounded-md border border-[#765CFF]/35 bg-[#765CFF]/15 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#9B8AFF]">
          {clamped}%
        </span>
      </div>

      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={clamped}
        onChange={(e) => onChangePercent(Number(e.target.value))}
        style={trackStyle}
        className="meterline-slider mt-3.5 w-full"
      />

      {hint && (
        <div className="mt-2 flex items-center justify-between text-[11px] text-[#929BAD]">
          <span>0%</span>
          <span className="text-center">{hint}</span>
          <span>100%</span>
        </div>
      )}
    </div>
  );
}
