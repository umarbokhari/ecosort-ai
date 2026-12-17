import { cn } from "@/lib/utils";

/**
 * Glassmorphic Card container used across inner app pages.
 */
export function Card({ className, ...props }) {
  return (
    <div
      className={cn(
        "rounded-[18px] border border-[rgba(150,175,230,0.14)] bg-[rgba(12,18,38,0.62)] text-[#f3f6ff] shadow-[0_24px_70px_-30px_rgba(0,0,0,0.8)] backdrop-blur-xl",
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }) {
  return (
    <div className={cn("flex flex-col space-y-1.5 p-5 sm:p-6", className)} {...props} />
  );
}

export function CardTitle({ className, ...props }) {
  return (
    <h3
      className={cn("text-lg font-bold leading-snug tracking-tight text-[#f3f6ff]", className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }) {
  return (
    <p className={cn("text-sm text-[#9aa6c4]", className)} {...props} />
  );
}

export function CardContent({ className, ...props }) {
  return <div className={cn("p-5 pt-0 sm:p-6 sm:pt-0", className)} {...props} />;
}

export function CardFooter({ className, ...props }) {
  return (
    <div
      className={cn("flex items-center p-5 pt-0 sm:p-6 sm:pt-0", className)}
      {...props}
    />
  );
}
