import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-gradient-to-b from-[#5df0a8] to-[#2fd38a] text-[#032018]",
        secondary:
          "border-[#5df0a8]/25 bg-[#5df0a8]/12 text-[#5df0a8]",
        outline:
          "border-[rgba(150,175,230,0.25)] bg-white/[0.04] text-[#f3f6ff]",
        destructive:
          "border-red-500/35 bg-red-500/15 text-red-300",
        warning:
          "border-amber-400/35 bg-amber-400/15 text-amber-200",
        info:
          "border-sky-400/35 bg-sky-400/15 text-sky-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
