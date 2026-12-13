import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Scan from "@/models/Scan";
import {
  classifyWasteImage,
  generateTailoredAdvice,
  getModelVersion,
} from "@/lib/ai";
import {
  getDisposalRule,
  buildLocalDisposalContext,
  WASTE_CATEGORIES,
} from "@/lib/disposalRules";
import { scanNoteSchema, formatZodError } from "@/lib/validators";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const DAILY_SCAN_LIMIT = 20;
const MIN_CONFIDENCE = 0.6;

/**
 * POST /api/scans
 * Implements the complete 7-step EcoSort AI pipeline:
 * 1. Input     — multipart/form-data (image + optional note + optional language)
 * 2. Validate  — logged in, JPG/PNG only, <= 5 MB, per-user limit of 20 scans/day
 * 3. Prepare   — read buffer + resolve user's English/Urdu language context
 * 4. AI Model  — vision model returns structured JSON (category, itemName, confidence)
 * 5. Verify    — Zod validation + 1 retry; if confidence < 0.6 ask user to retake;
 *                then Step 2 combines detected category with Pakistan disposal rules
 * 6. Store     — upload image to Vercel Blob + save scan record in MongoDB
 * 7. Present   — return structured scan JSON (201) for the result card UI
 */
export async function POST(request) {
  try {
    // --- Step 2a: Authentication ---
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in to scan items." }, { status: 401 });
    }

    // --- Step 1: Collect Input ---
    let formData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: "Please upload an image using multipart form data." },
        { status: 400 }
      );
    }

    const file = formData.get("image");
    const rawNote = formData.get("note");
    const requestedLang = formData.get("language");

    // --- Step 2b: Validate File Type, Size & Optional Note ---
    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "Please select or capture a photo first." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPG and PNG images are allowed." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image is too large. Maximum allowed size is 5 MB." },
        { status: 400 }
      );
    }

    const parsedNote = scanNoteSchema.safeParse(
      typeof rawNote === "string" ? rawNote : ""
    );
    if (!parsedNote.success) {
      return NextResponse.json(
        { error: formatZodError(parsedNote.error) },
        { status: 400 }
      );
    }
    const userNote = parsedNote.data;

    // --- Step 2c: Enforce Per-User Daily Limit (20 scans/day) ---
    await connectDB();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const scansToday = await Scan.countDocuments({
      userId: user.id,
      createdAt: { $gte: startOfToday },
    });

    if (scansToday >= DAILY_SCAN_LIMIT) {
      return NextResponse.json(
        {
          error: `You have reached your daily limit of ${DAILY_SCAN_LIMIT} scans. Please try again tomorrow.`,
        },
        { status: 429 }
      );
    }

    // --- Step 3: Prepare Image Buffer & Language Context ---
    const arrayBuffer = await file.arrayBuffer();
    const imageBuffer = Buffer.from(arrayBuffer);
    const language =
      requestedLang === "ur" || requestedLang === "en"
        ? requestedLang
        : user.preferredLanguage || "en";

    // --- Step 4 & 5a: Vision Model Call + Zod Validation (with 1 retry) ---
    let vision;
    try {
      vision = await classifyWasteImage({
        imageBuffer,
        mimeType: file.type,
        userNote,
      });
    } catch (aiError) {
      console.error("Vision AI error:", aiError);
      return NextResponse.json(
        {
          error:
            "We could not analyze this photo right now. Please try again in a moment.",
        },
        { status: 502 }
      );
    }

    // Business rule: ask user to retake photo if confidence is below 60%
    if (vision.confidence < MIN_CONFIDENCE) {
      return NextResponse.json(
        {
          lowConfidence: true,
          confidence: vision.confidence,
          itemName: vision.itemName,
          error:
            language === "ur"
              ? "تصویر واضح نہیں ہے (اعتماد 60% سے کم ہے)۔ براہِ کرم بہتر روشنی میں دوبارہ تصویر لیں۔"
              : "Confidence is too low (under 60%). Please retake a clearer, well-lit photo of the item.",
        },
        { status: 422 }
      );
    }

    // --- Step 5b: Second AI Step — Ground with Local Pakistan Disposal Rules ---
    const localRule = getDisposalRule(vision.category, language);
    const localContext = buildLocalDisposalContext(vision.category, language);

    let tailoredAdvice;
    try {
      tailoredAdvice = await generateTailoredAdvice({
        itemName: vision.itemName,
        category: vision.category,
        localContext,
        language,
        userNote,
      });
    } catch (adviceError) {
      // Safe fallback to our curated Pakistan rules dataset if Step 2 fails
      console.warn("Advice generation fallback used:", adviceError?.message);
      tailoredAdvice = {
        summary: localRule.summary,
        steps: localRule.steps,
        localTip: localRule.localTip,
      };
    }

    // --- Step 6a: Upload Image to Vercel Blob (never write to local disk) ---
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json(
        {
          error:
            "File storage is not configured yet. Please connect Vercel Blob and set BLOB_READ_WRITE_TOKEN.",
        },
        { status: 503 }
      );
    }

    const extension = file.type === "image/png" ? "png" : "jpg";
    const blobPath = `scans/${user.id}/${Date.now()}.${extension}`;

    const blob = await put(blobPath, imageBuffer, {
      access: "public",
      contentType: file.type,
    });

    // --- Step 6b: Store Scan Record in MongoDB ---
    const savedScan = await Scan.create({
      userId: user.id,
      imageUrl: blob.url,
      userNote,
      itemName: vision.itemName,
      category: vision.category,
      confidence: vision.confidence,
      recyclable: localRule.recyclable,
      binColor: localRule.binColor,
      binName: localRule.binName,
      language,
      advice: tailoredAdvice,
      modelVersion: getModelVersion(),
    });

    // --- Step 7: Present ---
    return NextResponse.json(
      {
        scan: {
          id: String(savedScan._id),
          imageUrl: savedScan.imageUrl,
          userNote: savedScan.userNote,
          itemName: savedScan.itemName,
          category: savedScan.category,
          confidence: savedScan.confidence,
          recyclable: savedScan.recyclable,
          binColor: savedScan.binColor,
          binName: savedScan.binName,
          language: savedScan.language,
          advice: savedScan.advice,
          modelVersion: savedScan.modelVersion,
          createdAt: savedScan.createdAt,
        },
        remainingToday: Math.max(0, DAILY_SCAN_LIMIT - (scansToday + 1)),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/scans error:", error);
    return NextResponse.json(
      { error: "Something went wrong while saving your scan. Please try again." },
      { status: 500 }
    );
  }
}

/**
 * GET /api/scans?page=1&limit=10&category=plastic&q=bottle
 * Returns paginated scan history strictly scoped to the logged-in user.
 */
export async function GET(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(
      24,
      Math.max(1, parseInt(searchParams.get("limit") || "9", 10) || 9)
    );
    const category = searchParams.get("category") || "";
    const queryText = (searchParams.get("q") || "").trim();

    // Always filter by the logged-in user's ID
    const filter = { userId: user.id };
    if (category && WASTE_CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (queryText) {
      const escaped = queryText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.itemName = { $regex: escaped, $options: "i" };
    }

    await connectDB();

    const [scans, total] = await Promise.all([
      Scan.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Scan.countDocuments(filter),
    ]);

    return NextResponse.json({
      scans: scans.map((s) => ({
        id: String(s._id),
        imageUrl: s.imageUrl,
        itemName: s.itemName,
        category: s.category,
        confidence: s.confidence,
        recyclable: s.recyclable,
        binColor: s.binColor,
        binName: s.binName,
        language: s.language,
        createdAt: s.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("GET /api/scans error:", error);
    return NextResponse.json(
      { error: "Unable to load scan history right now." },
      { status: 500 }
    );
  }
}
