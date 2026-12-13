import rulesData from "@/data/pakistan-disposal-rules.json";

/**
 * Canonical list of waste categories supported by EcoSort AI.
 * Used by Zod schemas, Mongoose models, AI prompts, and the dashboard.
 */
export const WASTE_CATEGORIES = [
  "plastic",
  "paper",
  "glass",
  "metal",
  "organic",
  "ewaste",
  "hazardous",
  "general",
];

/**
 * Looks up a Pakistan disposal rule by category and language ("en" | "ur").
 * Falls back safely to "general" if an unknown category is passed.
 */
export function getDisposalRule(category, lang = "en") {
  const normalizedCategory = WASTE_CATEGORIES.includes(category)
    ? category
    : "general";
  const safeLang = lang === "ur" ? "ur" : "en";
  const entry = rulesData.categories[normalizedCategory];
  const localized = entry[safeLang] || entry.en;

  return {
    category: entry.id,
    recyclable: entry.recyclable,
    binColor: entry.binColor,
    label: localized.label,
    binName: localized.binName,
    recyclabilityLabel: localized.recyclabilityLabel,
    summary: localized.summary,
    steps: localized.steps,
    localTip: localized.localTip,
  };
}

/**
 * Returns all categories with their localized labels (useful for filter dropdowns
 * and feedback correction selectors).
 */
export function getAllCategories(lang = "en") {
  return WASTE_CATEGORIES.map((category) => getDisposalRule(category, lang));
}

/**
 * Builds a concise text block from the local Pakistan dataset to ground Step 2
 * of the AI pipeline (Level 3 AI: vision classification + local dataset grounding).
 */
export function buildLocalDisposalContext(category, lang = "en") {
  const rule = getDisposalRule(category, lang);
  return [
    `Category: ${rule.category} (${rule.label})`,
    `Recyclable: ${rule.recyclable ? "Yes" : "No"} (${rule.recyclabilityLabel})`,
    `Recommended Bin: ${rule.binName} (color: ${rule.binColor})`,
    `Local Pakistan Summary: ${rule.summary}`,
    `Standard Steps: ${rule.steps.join(" | ")}`,
    `Pakistan Local Tip: ${rule.localTip}`,
  ].join("\n");
}
