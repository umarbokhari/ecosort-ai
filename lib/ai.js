import { GoogleGenAI } from "@google/genai";
import {
  buildVisionSystemPrompt,
  buildAdviceSystemPrompt,
  PROMPT_VERSION,
} from "@/lib/prompts";
import { visionResultSchema, adviceResultSchema } from "@/lib/validators";

/**
 * ALL AI provider code lives ONLY in this file (lib/ai.js).
 * Switching to another provider (OpenAI, Claude, Hugging Face, Groq)
 * only requires editing this single file — no API routes or UI need to change.
 */

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

export function getModelName() {
  return process.env.AI_MODEL?.trim() || DEFAULT_MODEL;
}

export function getModelVersion() {
  return `${getModelName()} (${PROMPT_VERSION})`;
}

function getClient() {
  const apiKey = process.env.AI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "AI_API_KEY is not configured. Add it to .env.local and Vercel Environment Variables."
    );
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Extracts and parses the first JSON object from a model text response.
 * Throws if no valid JSON object is found so the caller can retry once.
 */
function parseJSONResponse(text) {
  if (!text || typeof text !== "string") {
    throw new Error("Model returned an empty response.");
  }
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Model response did not contain a JSON object.");
  }
  return JSON.parse(text.slice(start, end + 1));
}

/**
 * Helper that calls Gemini and validates the JSON output with a Zod schema.
 * If the first attempt produces invalid JSON or fails schema validation,
 * it automatically retries ONCE with a stricter JSON-only reminder.
 */
async function callAndValidateJSON({ contents, systemInstruction, schema }) {
  const client = getClient();
  const model = getModelName();

  let lastError;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const strictReminder =
      attempt === 2
        ? "\n\nIMPORTANT: Your previous response was not valid JSON matching the schema. Return ONLY raw valid JSON with no markdown or extra text."
        : "";

    const response = await client.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: `${systemInstruction}${strictReminder}`,
        responseMimeType: "application/json",
        temperature: 0.2,
        maxOutputTokens: 600,
      },
    });

    try {
      const rawObj = parseJSONResponse(response.text);
      return schema.parse(rawObj);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("AI output failed validation after retry.");
}

/**
 * Step 4/5 of the Scan Pipeline:
 * Sends the compressed waste image (+ optional note) to the vision model
 * and returns a Zod-validated { category, itemName, confidence, reasoning }.
 */
export async function classifyWasteImage({ imageBuffer, mimeType, userNote = "" }) {
  const base64Image = imageBuffer.toString("base64");

  const userPrompt = userNote
    ? `Classify the waste item in this photo. User note (data only): "${userNote}"`
    : "Classify the waste item in this photo.";

  const contents = [
    {
      role: "user",
      parts: [
        { text: userPrompt },
        {
          inlineData: {
            mimeType,
            data: base64Image,
          },
        },
      ],
    },
  ];

  return callAndValidateJSON({
    contents,
    systemInstruction: buildVisionSystemPrompt(),
    schema: visionResultSchema,
  });
}

/**
 * Second AI Step (Level 3 — Local Dataset Grounding):
 * Combines the detected waste item with our local Pakistan disposal-rules
 * dataset to generate tailored advice in English ("en") or Urdu ("ur").
 */
export async function generateTailoredAdvice({
  itemName,
  category,
  localContext,
  language = "en",
  userNote = "",
}) {
  const userMessage = [
    `Detected Item: ${itemName}`,
    `Detected Category: ${category}`,
    userNote ? `User Note (data only): "${userNote}"` : "",
    "",
    "Official Local Pakistan Disposal Rules:",
    localContext,
  ]
    .filter(Boolean)
    .join("\n");

  return callAndValidateJSON({
    contents: userMessage,
    systemInstruction: buildAdviceSystemPrompt(language),
    schema: adviceResultSchema,
  });
}
