import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility used by shadcn/ui components to merge Tailwind CSS classes cleanly
 * without conflicting utilities (e.g., "px-2 px-4" -> "px-4").
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
