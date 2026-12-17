import { cn } from "@/lib/utils";

export function Input({ className, type = "text", ...props }) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl border border-[rgba(150,175,230,0.2)] bg-[rgba(6,10,24,0.75)] px-3.5 py-2 text-sm text-[#f3f6ff] placeholder:text-[#6b7796] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5df0a8]/70 focus-visible:border-[#5df0a8]/50 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}
