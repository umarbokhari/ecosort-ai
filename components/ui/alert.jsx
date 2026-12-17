import { cn } from "@/lib/utils";

/**
 * Dark-glass alert banner for errors, warnings, success messages, and disclaimers.
 */
const variantStyles = {
  info: "border-[#5df0a8]/25 bg-[#5df0a8]/10 text-[#d8ffec]",
  error: "border-red-500/35 bg-red-500/12 text-red-200",
  warning: "border-amber-400/35 bg-amber-400/12 text-amber-100",
  success: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
};

export function Alert({ variant = "info", className, children, ...props }) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-xl border px-4 py-3 text-sm leading-relaxed backdrop-blur-md",
        variantStyles[variant] || variantStyles.info,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
