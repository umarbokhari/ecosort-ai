"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Upload, RotateCcw, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

/**
 * Mobile-first image input supporting both:
 * 1. File upload (JPG/PNG)
 * 2. Live webcam / phone rear camera capture
 * Calls `onFileSelect(file)` whenever the user picks or captures a photo.
 */
export default function CameraCapture({ previewUrl, onFileSelect, onClear, disabled }) {
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");

  // Stop the camera stream cleanly whenever the component unmounts
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }

  async function startCamera() {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Your browser does not support webcam capture. Please upload a photo instead.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);

      // Attach stream once the <video> element renders
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError(
        "Could not access camera. Please allow camera permission or upload an image file."
      );
    }
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], `webcam-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        stopCamera();
        onFileSelect(capturedFile);
      },
      "image/jpeg",
      0.9
    );
  }

  function handleFileChange(event) {
    const selected = event.target.files?.[0];
    if (selected) {
      stopCamera();
      onFileSelect(selected);
    }
    // Reset input so re-selecting the same file still fires onChange
    event.target.value = "";
  }

  return (
    <div className="space-y-3">
      {cameraError && <Alert variant="error">{cameraError}</Alert>}

      {/* Hidden file input (JPG/PNG only) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
      />

      {/* Mode 1: Live Webcam View */}
      {cameraActive ? (
        <div className="overflow-hidden rounded-xl border border-border bg-black">
          <video
            ref={videoRef}
            playsInline
            muted
            className="max-h-80 w-full object-contain"
          />
          <div className="flex items-center justify-center gap-3 bg-card p-3">
            <Button type="button" onClick={capturePhoto} disabled={disabled}>
              <Camera className="h-4 w-4" />
              Capture Photo
            </Button>
            <Button type="button" variant="outline" onClick={stopCamera}>
              <VideoOff className="h-4 w-4" />
              Cancel
            </Button>
          </div>
        </div>
      ) : previewUrl ? (
        /* Mode 2: Selected Image Preview */
        <div className="overflow-hidden rounded-xl border border-border bg-muted/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Selected waste item preview"
            className="max-h-80 w-full object-contain bg-black/5"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card p-3">
            <span className="text-xs text-muted-foreground">
              Photo ready — will be resized to max 1280px before upload.
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClear}
              disabled={disabled}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Choose Another
            </Button>
          </div>
        </div>
      ) : (
        /* Mode 3: Empty Picker Box */
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[rgba(150,175,230,0.22)] bg-[rgba(6,10,24,0.55)] px-4 py-10 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
            <Camera className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-foreground">
            Upload a waste photo or use your camera
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            JPG or PNG, up to 5 MB. Clear lighting gives the best accuracy.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
            >
              <Upload className="h-4 w-4" />
              Upload Photo
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={startCamera}
              disabled={disabled}
            >
              <Camera className="h-4 w-4" />
              Use Webcam
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
