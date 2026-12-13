import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import mongoose from "mongoose";
import { ArrowLeft, Camera } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Scan from "@/models/Scan";
import Feedback from "@/models/Feedback";
import ScanResultCard from "@/components/ScanResultCard";
import FeedbackBox from "@/components/FeedbackBox";
import DeleteScanButton from "@/components/DeleteScanButton";
import { Button } from "@/components/ui/button";

/**
 * Scan Result page (/scans/[id])
 * Strictly verifies that the requested scan belongs to the logged-in user.
 */
export default async function ScanDetailPage({ params }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectDB();

  // Security: Always filter by BOTH _id and userId
  const scanDoc = await Scan.findOne({ _id: id, userId: user.id }).lean();
  if (!scanDoc) {
    notFound();
  }

  const feedbackDoc = await Feedback.findOne({
    scanId: scanDoc._id,
    userId: user.id,
  }).lean();

  const initialFeedback = feedbackDoc
    ? {
        wasCorrect: feedbackDoc.wasCorrect,
        suggestedCategory: feedbackDoc.suggestedCategory || "",
        comment: feedbackDoc.comment || "",
      }
    : null;

  const scan = {
    id: String(scanDoc._id),
    imageUrl: scanDoc.imageUrl,
    userNote: scanDoc.userNote,
    itemName: scanDoc.itemName,
    category: scanDoc.category,
    confidence: scanDoc.confidence,
    recyclable: scanDoc.recyclable,
    binColor: scanDoc.binColor,
    binName: scanDoc.binName,
    language: scanDoc.language,
    advice: scanDoc.advice,
    modelVersion: scanDoc.modelVersion,
    createdAt: scanDoc.createdAt.toISOString(),
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/history">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to History
          </Button>
        </Link>

        <div className="flex items-center gap-2">
          <DeleteScanButton scanId={scan.id} />
          <Link href="/scan">
            <Button size="sm">
              <Camera className="h-4 w-4" />
              Scan Another Item
            </Button>
          </Link>
        </div>
      </div>

      <ScanResultCard scan={scan} />
      <FeedbackBox
        scanId={scan.id}
        language={scan.language}
        initialFeedback={initialFeedback}
      />
    </div>
  );
}
