import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { del } from "@vercel/blob";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Scan from "@/models/Scan";
import Feedback from "@/models/Feedback";

/**
 * GET /api/scans/[id]
 * Returns one scan ONLY if it belongs to the currently logged-in user.
 * If another user tries to open this URL, returns 404 (prevents IDOR).
 */
export async function GET(_request, context) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in." }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Scan not found." }, { status: 404 });
    }

    await connectDB();

    // Critical security check: filter by BOTH _id and userId
    const scan = await Scan.findOne({ _id: id, userId: user.id }).lean();
    if (!scan) {
      return NextResponse.json({ error: "Scan not found." }, { status: 404 });
    }

    const feedback = await Feedback.findOne({
      scanId: scan._id,
      userId: user.id,
    }).lean();

    return NextResponse.json({
      scan: {
        id: String(scan._id),
        imageUrl: scan.imageUrl,
        userNote: scan.userNote,
        itemName: scan.itemName,
        category: scan.category,
        confidence: scan.confidence,
        recyclable: scan.recyclable,
        binColor: scan.binColor,
        binName: scan.binName,
        language: scan.language,
        advice: scan.advice,
        modelVersion: scan.modelVersion,
        createdAt: scan.createdAt,
      },
      feedback: feedback
        ? {
            wasCorrect: feedback.wasCorrect,
            suggestedCategory: feedback.suggestedCategory,
            comment: feedback.comment,
          }
        : null,
    });
  } catch (error) {
    console.error("GET /api/scans/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to load this scan right now." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/scans/[id]
 * Deletes a scan ONLY if it belongs to the currently logged-in user.
 * Also removes its feedback record and cleans up the Vercel Blob photo.
 */
export async function DELETE(_request, context) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in." }, { status: 401 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Scan not found." }, { status: 404 });
    }

    await connectDB();

    const deleted = await Scan.findOneAndDelete({
      _id: id,
      userId: user.id,
    }).lean();

    if (!deleted) {
      return NextResponse.json({ error: "Scan not found." }, { status: 404 });
    }

    await Feedback.deleteMany({ scanId: deleted._id, userId: user.id });

    // Best-effort cleanup in Vercel Blob
    if (deleted.imageUrl && process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        await del(deleted.imageUrl);
      } catch (blobErr) {
        console.warn("Blob delete skipped:", blobErr?.message);
      }
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/scans/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to delete this scan right now." },
      { status: 500 }
    );
  }
}
