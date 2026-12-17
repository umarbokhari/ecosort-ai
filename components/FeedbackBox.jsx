"use client";

import { useState } from "react";
import { ThumbsUp, ThumbsDown, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllCategories } from "@/lib/disposalRules";

/**
 * Interactive "Was this correct?" feedback box shown on /scans/[id].
 * Persists user feedback to MongoDB via POST /api/scans/[id]/feedback.
 */
export default function FeedbackBox({
  scanId,
  language = "en",
  initialFeedback = null,
}) {
  const isUrdu = language === "ur";
  const categories = getAllCategories(language);

  const [savedFeedback, setSavedFeedback] = useState(initialFeedback);
  const [showCorrectionForm, setShowCorrectionForm] = useState(false);
  const [suggestedCategory, setSuggestedCategory] = useState(
    initialFeedback?.suggestedCategory || ""
  );
  const [comment, setComment] = useState(initialFeedback?.comment || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submitFeedback(payload) {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/scans/${scanId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save your feedback.");
        return;
      }
      setSavedFeedback(data.feedback);
      setShowCorrectionForm(false);
    } catch {
      setError("Network error while saving feedback.");
    } finally {
      setSaving(false);
    }
  }

  function handleThumbsUp() {
    submitFeedback({ wasCorrect: true, suggestedCategory: "", comment: "" });
  }

  function handleCorrectionSubmit(event) {
    event.preventDefault();
    submitFeedback({
      wasCorrect: false,
      suggestedCategory,
      comment: comment.trim(),
    });
  }

  return (
    <Card dir={isUrdu ? "rtl" : "ltr"}>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          {isUrdu ? "کیا یہ شناخت درست تھی؟" : "Was this identification correct?"}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <div className="flex flex-wrap gap-2.5">
          <Button
            type="button"
            variant={savedFeedback?.wasCorrect === true ? "default" : "outline"}
            size="sm"
            disabled={saving}
            onClick={handleThumbsUp}
          >
            {saving && !showCorrectionForm ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ThumbsUp className="h-4 w-4" />
            )}
            {isUrdu ? "جی ہاں، درست ہے" : "Yes, it was correct"}
          </Button>

          <Button
            type="button"
            variant={
              savedFeedback?.wasCorrect === false || showCorrectionForm
                ? "destructive"
                : "outline"
            }
            size="sm"
            disabled={saving}
            onClick={() => setShowCorrectionForm(true)}
          >
            <ThumbsDown className="h-4 w-4" />
            {isUrdu ? "نہیں، غلط ہے" : "No, it was wrong"}
          </Button>
        </div>

        {/* Correction form shown when user clicks "No" */}
        {showCorrectionForm && (
          <form
            onSubmit={handleCorrectionSubmit}
            className="space-y-3 rounded-lg border border-border bg-muted/40 p-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="suggestedCategory">
                {isUrdu
                  ? "درست کیٹیگری کون سی ہونی چاہیے؟ (اختیاری)"
                  : "What was the actual category? (optional)"}
              </Label>
              <select
                id="suggestedCategory"
                value={suggestedCategory}
                onChange={(e) => setSuggestedCategory(e.target.value)}
                disabled={saving}
                className="flex h-11 w-full rounded-xl border border-[rgba(150,175,230,0.2)] bg-[rgba(6,10,24,0.75)] px-3.5 py-2 text-sm text-[#f3f6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5df0a8]/70"
              >
                <option value="">
                  {isUrdu ? "کیٹیگری منتخب کریں..." : "Select a category..."}
                </option>
                {categories.map((cat) => (
                  <option key={cat.category} value={cat.category}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="feedbackComment">
                {isUrdu ? "مختصر تبصرہ (اختیاری)" : "Short note (optional)"}
              </Label>
              <input
                id="feedbackComment"
                type="text"
                maxLength={500}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={saving}
                placeholder={
                  isUrdu
                    ? "مثلاً یہ گتہ تھا، پلاسٹک نہیں"
                    : "e.g. This was actually cardboard, not plastic"
                }
                className="flex h-11 w-full rounded-xl border border-[rgba(150,175,230,0.2)] bg-[rgba(6,10,24,0.75)] px-3.5 py-2 text-sm text-[#f3f6ff] placeholder:text-[#6b7796] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5df0a8]/70"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Saving...
                  </>
                ) : isUrdu ? (
                  "فیڈبیک محفوظ کریں"
                ) : (
                  "Submit Feedback"
                )}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={saving}
                onClick={() => setShowCorrectionForm(false)}
              >
                {isUrdu ? "منسوخ" : "Cancel"}
              </Button>
            </div>
          </form>
        )}

        {/* Saved confirmation */}
        {savedFeedback && !showCorrectionForm && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-primary">
            <CheckCircle2 className="h-4 w-4" />
            {isUrdu
              ? "شکریہ! آپ کا فیڈبیک محفوظ ہو گیا ہے۔"
              : "Thanks! Your feedback has been saved to help measure EcoSort AI accuracy."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
