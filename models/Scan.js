import mongoose from "mongoose";
import { WASTE_CATEGORIES } from "@/lib/disposalRules";

/**
 * Scan Mongoose Model
 * Stores every completed waste scan for a logged-in user, including:
 * - Vercel Blob imageUrl (never stored on disk)
 * - Structured AI vision output (itemName, category, confidence)
 * - Tailored Pakistan disposal advice (in "en" or "ur")
 * - AI model version used for traceability & evaluation
 */
const ScanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    userNote: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    itemName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    category: {
      type: String,
      enum: WASTE_CATEGORIES,
      required: true,
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    recyclable: {
      type: Boolean,
      required: true,
    },
    binColor: {
      type: String,
      required: true,
    },
    binName: {
      type: String,
      required: true,
    },
    language: {
      type: String,
      enum: ["en", "ur"],
      default: "en",
    },
    advice: {
      summary: { type: String, required: true },
      steps: {
        type: [String],
        validate: {
          validator: (arr) => Array.isArray(arr) && arr.length >= 1,
          message: "At least one disposal step is required",
        },
      },
      localTip: { type: String, default: "" },
    },
    modelVersion: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for fast paginated history, daily quota counts, and dashboard stats
ScanSchema.index({ userId: 1, createdAt: -1 });
ScanSchema.index({ userId: 1, category: 1 });

const Scan = mongoose.models.Scan || mongoose.model("Scan", ScanSchema);

export default Scan;
