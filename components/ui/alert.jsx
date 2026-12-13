import { cn } from "@/lib/utils";

/**
 * Clean alert banner for error messages, success messages, and disclaimers.
 */
const variantStyles = {
  info: "border-emerald-200 bg-emerald-50 text-emerald-950",
  error: "border-red-200 bg-red-50 text-red-900",
  warning: "border-amber-200 bg-amber-50 text-amber-950",
  success: "border-green-200 bg-green-50 text-green-900",
};

export function Alert({ variant = "info", className, children, ...props }) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-lg border px-4 py-3 text-sm leading-relaxed",
        variantStyles[variant] || variantStyles.info,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
