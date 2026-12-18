/**
 * EcoSort AI — Evaluation Script (Section 12.5 of Semester Project Guide)
 *
 * Runs all labeled waste photos in `eval/dataset.json` through the exact same
 * vision classification prompt and Zod schema used in production, then outputs:
 *  - Overall accuracy & low-confidence rate
 *  - Per-category accuracy table (Markdown)
 *  - Failure list with expected vs predicted category & confidence
 *  - Saved reports: `eval/results.md` and `eval/results.json`
 *
 * Usage:
 *   npm run eval
 */

import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

// Load .env.local automatically (Node.js 20.12+)
if (typeof process.loadEnvFile === "function" && fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const WASTE_CATEGORIES = [
  "plastic",
  "paper",
  "glass",
  "metal",
  "organic",
  "ewaste",
  "hazardous",
  "general",
];

const visionResultSchema = z.object({
  category: z.enum(WASTE_CATEGORIES),
  itemName: z.string().trim().min(2).max(120),
  confidence: z.number().min(0).max(1),
  reasoning: z.string().trim().max(300).optional().default(""),
});

const SYSTEM_PROMPT = `You are EcoSort AI, a waste-classification vision assistant for households and campuses in Pakistan.
Allowed categories (choose EXACTLY one): ${WASTE_CATEGORIES.join(", ")}.
Category boundary rules (v2):
- "plastic": PET bottles, HDPE jugs, plastic containers/tubs.
- "paper": newspapers, office paper, notebooks, cardboard boxes.
- "glass": glass bottles and jars.
- "metal": aluminum cans, tin cans, foil trays, metal lids.
- "organic": food waste, fruits, vegetables, peels, spoiled produce.
- "ewaste": all batteries (AA/AAA, rechargeable, car/lead-acid, lithium), chargers, cables, broken electronics.
- "hazardous": chemical bottles, paint, expired medicines, CFL bulbs, medical sharps/syringes.
- "general": everyday non-recyclable household trash (disposable masks, used tissues, chips wrappers, mixed trash).
Respond with ONLY valid JSON:
{
  "category": "plastic",
  "itemName": "PET Plastic Water Bottle",
  "confidence": 0.92,
  "reasoning": "Short reason"
}`;

const apiKey = process.env.AI_API_KEY?.trim();
const model = process.env.AI_MODEL?.trim() || "gemini-3.5-flash-lite";

if (!apiKey) {
  console.error("ERROR: AI_API_KEY is missing. Add it to .env.local first.");
  process.exit(1);
}

const client = new GoogleGenAI({ apiKey });
const datasetPath = path.resolve("eval/dataset.json");
const dataset = JSON.parse(fs.readFileSync(datasetPath, "utf8"));

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  return "image/jpeg";
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function classifyImage(filePath) {
  const buffer = fs.readFileSync(filePath);
  const mimeType = getMimeType(filePath);

  let lastError;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const response = await client.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [
              { text: "Classify the waste item in this photo." },
              { inlineData: { mimeType, data: buffer.toString("base64") } },
            ],
          },
        ],
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: "application/json",
          temperature: 0.2,
          maxOutputTokens: 400,
        },
      });

      const text = response.text || "";
      const jsonText = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
      return visionResultSchema.parse(JSON.parse(jsonText));
    } catch (err) {
      lastError = err;
      const msg = String(err?.message || "");
      const isTransient = msg.includes("503") || msg.includes("429") || msg.includes("UNAVAILABLE");
      if (isTransient && attempt < 4) {
        const backoffMs = 2000 * Math.pow(2, attempt - 1);
        await sleep(backoffMs);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function main() {
  const existingItems = dataset.filter((item) => fs.existsSync(path.resolve(item.file)));
  const missingCount = dataset.length - existingItems.length;

  console.log(`\nEcoSort AI Evaluation Harness`);
  console.log(`Model: ${model}`);
  console.log(`Found ${existingItems.length} / ${dataset.length} test images.\n`);

  if (existingItems.length === 0) {
    console.log(
      "No test images found yet. Drop 30+ JPG/PNG photos into eval/images/ matching eval/dataset.json, then re-run `npm run eval`."
    );
    process.exit(0);
  }

  const results = [];
  for (let i = 0; i < existingItems.length; i++) {
    const item = existingItems[i];
    process.stdout.write(`[${i + 1}/${existingItems.length}] Testing ${item.id} (${item.expectedCategory})... `);

    try {
      const prediction = await classifyImage(path.resolve(item.file));
      const correct = prediction.category === item.expectedCategory;
      const lowConfidence = prediction.confidence < 0.6;
      console.log(
        `${correct ? "PASS" : "FAIL"} -> got "${prediction.category}" (${Math.round(
          prediction.confidence * 100
        )}%)`
      );
      results.push({
        id: item.id,
        file: item.file,
        description: item.description,
        expected: item.expectedCategory,
        predicted: prediction.category,
        itemName: prediction.itemName,
        confidence: prediction.confidence,
        lowConfidence,
        correct,
        error: null,
      });
    } catch (err) {
      console.log(`ERROR -> ${err.message}`);
      results.push({
        id: item.id,
        file: item.file,
        description: item.description,
        expected: item.expectedCategory,
        predicted: "ERROR",
        itemName: "",
        confidence: 0,
        lowConfidence: true,
        correct: false,
        error: err.message,
      });
    }

    // Small delay to stay comfortably within free-tier rate limits
    if (i < existingItems.length - 1) {
      await sleep(1200);
    }
  }

  const total = results.length;
  const correctCount = results.filter((r) => r.correct).length;
  const lowConfCount = results.filter((r) => r.lowConfidence).length;
  const accuracy = ((correctCount / total) * 100).toFixed(1);

  // Per-category breakdown
  const perCategoryRows = WASTE_CATEGORIES.map((cat) => {
    const subset = results.filter((r) => r.expected === cat);
    if (subset.length === 0) return null;
    const catCorrect = subset.filter((r) => r.correct).length;
    const catAcc = ((catCorrect / subset.length) * 100).toFixed(1);
    return `| ${cat} | ${subset.length} | ${catCorrect} | ${catAcc}% |`;
  }).filter(Boolean);

  const failures = results.filter((r) => !r.correct);
  const failureRows = failures.map(
    (f) =>
      `| ${f.id} | ${f.description} | ${f.expected} | ${f.predicted} | ${Math.round(
        f.confidence * 100
      )}% | ${f.error || "-"} |`
  );

  const markdown = [
    `# EcoSort AI — Evaluation Results`,
    ``,
    `- **Date:** ${new Date().toISOString()}`,
    `- **Model:** \`${model}\``,
    `- **Images Tested:** ${total}${missingCount > 0 ? ` (${missingCount} missing from eval/images)` : ""}`,
    `- **Overall Accuracy:** **${accuracy}%** (${correctCount}/${total})`,
    `- **Low-Confidence (< 60%) Cases:** ${lowConfCount}`,
    ``,
    `## Per-Category Accuracy`,
    ``,
    `| Category | Tested | Correct | Accuracy |`,
    `| --- | ---: | ---: | ---: |`,
    ...perCategoryRows,
    ``,
    `## Failure List (${failures.length})`,
    ``,
    failures.length === 0
      ? `No failures recorded on this run!`
      : [
          `| ID | Description | Expected | Predicted | Confidence | Error |`,
          `| --- | --- | --- | --- | ---: | --- |`,
          ...failureRows,
        ].join("\n"),
    ``,
  ].join("\n");

  fs.writeFileSync(path.resolve("eval/results.md"), markdown, "utf8");
  fs.writeFileSync(
    path.resolve("eval/results.json"),
    JSON.stringify({ model, accuracy: Number(accuracy), total, correctCount, results }, null, 2),
    "utf8"
  );

  console.log("\n" + markdown);
  console.log("Saved eval/results.md and eval/results.json.");
}

main();
