import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Glassmorphic pill buttons matching the Ascend deep-space + mint design system.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#04060f] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-[#5df0a8] to-[#2fd38a] text-[#032018] shadow-[0_10px_30px_-8px_rgba(93,240,168,0.55),inset_0_1px_0_rgba(255,255,255,0.4)] hover:-translate-y-0.5 hover:shadow-[0_16px_38px_-8px_rgba(93,240,168,0.72)]",
        secondary:
          "border border-[#5df0a8]/25 bg-[#5df0a8]/12 text-[#5df0a8] hover:bg-[#5df0a8]/20",
        outline:
          "border border-[rgba(150,175,230,0.22)] bg-white/[0.04] text-[#f3f6ff] backdrop-blur-md hover:-translate-y-0.5 hover:bg-white/[0.09] hover:border-[rgba(150,175,230,0.35)]",
        ghost:
          "text-[#9aa6c4] hover:bg-white/[0.06] hover:text-[#f3f6ff]",
        destructive:
          "border border-red-500/40 bg-red-500/90 text-white hover:bg-red-600",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 px-3.5 text-xs",
        lg: "h-12 px-6 text-[15px]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export function Button({ className, variant, size, ...props }) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { buttonVariants };
