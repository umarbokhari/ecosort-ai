import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Scan from "@/models/Scan";
import Feedback from "@/models/Feedback";
import { feedbackSchema, formatZodError } from "@/lib/validators";

/**
 * POST /api/scans/[id]/feedback
 * Saves or updates the logged-in user's "Was this correct?" feedback for a scan.
 * Strictly verifies that the scan belongs to the current user before saving.
 */
export async function POST(request, context) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in." }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Scan not found." }, { status: 404 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();

    // Access control: verify the scan belongs to the logged-in user
    const scan = await Scan.findOne({ _id: id, userId: user.id }).lean();
    if (!scan) {
      return NextResponse.json({ error: "Scan not found." }, { status: 404 });
    }

    const { wasCorrect, suggestedCategory, comment } = parsed.data;

    // Upsert so the user can update their feedback without creating duplicates
    const saved = await Feedback.findOneAndUpdate(
      { scanId: scan._id, userId: user.id },
      {
        wasCorrect,
        suggestedCategory: wasCorrect ? "" : suggestedCategory,
        comment,
      },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    return NextResponse.json(
      {
        feedback: {
          wasCorrect: saved.wasCorrect,
          suggestedCategory: saved.suggestedCategory || "",
          comment: saved.comment || "",
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/scans/[id]/feedback error:", error);
    return NextResponse.json(
      { error: "Unable to save feedback right now. Please try again." },
      { status: 500 }
    );
  }
}
