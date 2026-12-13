import { z } from "zod";

/**
 * Centralized Zod validation schemas for all API requests and AI responses.
 * Server-side validation runs on every endpoint even when the UI also validates.
 */

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be at most 60 characters"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password is too long"),
  preferredLanguage: z.enum(["en", "ur"]).optional().default("en"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be at most 60 characters"),
  preferredLanguage: z.enum(["en", "ur"]),
});

/**
 * Turns a ZodError into a single friendly error message for API responses.
 */
export function formatZodError(error) {
  const firstIssue = error?.issues?.[0];
  return firstIssue?.message || "Please check your input and try again.";
}
