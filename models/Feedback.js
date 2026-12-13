import mongoose from "mongoose";
import { WASTE_CATEGORIES } from "@/lib/disposalRules";

/**
 * Feedback Mongoose Model
 * Stores the user's answer to "Was this correct?" for a specific scan.
 * Used to measure real-world AI accuracy and gather misclassified cases.
 */
const FeedbackSchema = new mongoose.Schema(
  {
    scanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Scan",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    wasCorrect: {
      type: Boolean,
      required: true,
    },
    suggestedCategory: {
      type: String,
      enum: [...WASTE_CATEGORIES, ""],
      default: "",
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// One feedback record per (scan, user) pair — users can update their feedback cleanly
FeedbackSchema.index({ scanId: 1, userId: 1 }, { unique: true });

const Feedback =
  mongoose.models.Feedback || mongoose.model("Feedback", FeedbackSchema);

export default Feedback;
