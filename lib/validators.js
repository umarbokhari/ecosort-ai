import { z } from "zod";
import { WASTE_CATEGORIES } from "@/lib/disposalRules";

/**
 * Centralized Zod validation schemas for all API requests and AI responses.
 * Server-side validation runs on every endpoint even when the UI also validates.
 */

// --- Auth & Profile Schemas ---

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

// --- Scan & AI Pipeline Schemas ---

export const scanNoteSchema = z
  .string()
  .trim()
  .max(300, "Note must be 300 characters or fewer")
  .optional()
  .default("");

/**
 * Step 4/5 AI Vision response schema:
 * Every vision model response MUST match this exact JSON shape.
 */
export const visionResultSchema = z.object({
  category: z.enum(WASTE_CATEGORIES),
  itemName: z.string().trim().min(2).max(120),
  confidence: z.number().min(0).max(1),
  reasoning: z.string().trim().max(300).optional().default(""),
});

/**
 * Step 2 Tailored Advice response schema:
 * Combines the detected waste item with our local Pakistan disposal rules.
 */
export const adviceResultSchema = z.object({
  summary: z.string().trim().min(10).max(400),
  steps: z.array(z.string().trim().min(5).max(260)).min(2).max(5),
  localTip: z.string().trim().min(5).max(320),
});

// --- Feedback Schema ---

export const feedbackSchema = z.object({
  wasCorrect: z.boolean(),
  suggestedCategory: z
    .enum([...WASTE_CATEGORIES, ""])
    .optional()
    .default(""),
  comment: z.string().trim().max(500, "Comment is too long").optional().default(""),
});

/**
 * Turns a ZodError into a single friendly error message for API responses.
 */
export function formatZodError(error) {
  const firstIssue = error?.issues?.[0];
  return firstIssue?.message || "Please check your input and try again.";
}
