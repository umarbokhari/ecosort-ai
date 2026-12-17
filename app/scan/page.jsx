"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles, RefreshCw } from "lucide-react";
import CameraCapture from "@/components/CameraCapture";
import { compressImageFile } from "@/lib/imageCompress";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const ALLOWED_TYPES = ["image/jpeg", "image/png"];
const MAX_ORIGINAL_BYTES = 10 * 1024 * 1024; // Allow up to 10 MB pre-compression

/**
 * Main AI Scan page (/scan)
 * Collects a waste photo (file upload or webcam) + optional note,
 * compresses it in the browser to max 1280px, submits to POST /api/scans,
 * handles low-confidence retake prompts and errors, and navigates to /scans/[id].
 */
export default function ScanPage() {
  const router = useRouter();

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [note, setNote] = useState("");
  const [language, setLanguage] = useState("en");
  const [statusMessage, setStatusMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [lowConfidenceInfo, setLowConfidenceInfo] = useState(null);

  // Load user's saved preferred language once
  useEffect(() => {
    async function loadLanguage() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.user?.preferredLanguage) {
            setLanguage(data.user.preferredLanguage);
          }
        }
      } catch {
        // Ignore — default "en" is fine
      }
    }
    loadLanguage();
  }, []);

  // Revoke object URL when preview changes or component unmounts
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileSelect(file) {
    setError("");
    setLowConfidenceInfo(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Only JPG and PNG images are allowed.");
      return;
    }

    if (file.size > MAX_ORIGINAL_BYTES) {
      setError("Selected file is too large. Please pick an image under 10 MB.");
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleClear() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl("");
    setError("");
    setLowConfidenceInfo(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!selectedFile) {
      setError("Please upload or capture a photo first.");
      return;
    }

    setSubmitting(true);
    setError("");
    setLowConfidenceInfo(null);

    try {
      // Step 3 (Client-side): Compress & resize to max 1280px
      setStatusMessage("Resizing and compressing photo...");
      const compressedFile = await compressImageFile(selectedFile);

      if (compressedFile.size > 5 * 1024 * 1024) {
        setError("Compressed photo is still over 5 MB. Please try a simpler photo.");
        return;
      }

      const formData = new FormData();
      formData.append("image", compressedFile);
      formData.append("note", note.trim());
      formData.append("language", language);

      setStatusMessage("Identifying waste item & generating Pakistan disposal advice...");
      const response = await fetch("/api/scans", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.status === 422 && data.lowConfidence) {
        setLowConfidenceInfo({
          message: data.error,
          confidence: Math.round((data.confidence || 0) * 100),
        });
        return;
      }

      if (!response.ok) {
        setError(data.error || "Could not analyze this photo. Please try again.");
        return;
      }

      // Navigate directly to the saved scan result page
      router.push(`/scans/${data.scan.id}`);
    } catch {
      setError("Network error while uploading your scan. Please try again.");
    } finally {
      setSubmitting(false);
      setStatusMessage("");
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Scan a Waste Item</CardTitle>
          <CardDescription>
            Take or upload a clear photo of one waste item to get bin color and
            disposal tips in English or Urdu. (Limit: 20 scans per day)
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <Alert variant="error">{error}</Alert>}

            {lowConfidenceInfo && (
              <Alert variant="warning" className="space-y-2">
                <p className="font-semibold">
                  Please retake the photo ({lowConfidenceInfo.confidence}% confidence)
                </p>
                <p>{lowConfidenceInfo.message}</p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleClear}
                  className="mt-1"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Try a Clearer Photo
                </Button>
              </Alert>
            )}

            <CameraCapture
              previewUrl={previewUrl}
              onFileSelect={handleFileSelect}
              onClear={handleClear}
              disabled={submitting}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="language">Advice Language</Label>
                <select
                  id="language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  disabled={submitting}
                  className="flex h-11 w-full rounded-xl border border-[rgba(150,175,230,0.2)] bg-[rgba(6,10,24,0.75)] px-3.5 py-2 text-sm text-[#f3f6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5df0a8]/70"
                >
                  <option value="en">English</option>
                  <option value="ur">Urdu (اردو)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="note">Optional Note (max 300 chars)</Label>
                <input
                  id="note"
                  type="text"
                  maxLength={300}
                  placeholder="e.g. oily inside, broken glass, empty"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  disabled={submitting}
                  className="flex h-11 w-full rounded-xl border border-[rgba(150,175,230,0.2)] bg-[rgba(6,10,24,0.75)] px-3.5 py-2 text-sm text-[#f3f6ff] placeholder:text-[#6b7796] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5df0a8]/70"
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={submitting || !selectedFile}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {statusMessage || "Analyzing..."}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Identify &amp; Get Disposal Advice
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
