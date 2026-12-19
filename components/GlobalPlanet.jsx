"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Leaf } from "lucide-react";
import PlanetCanvas from "@/components/PlanetCanvas";

/**
 * Mounts the 3D WebGL Earth once in the root layout and displays a sleek
 * orbital splash loader until the 3D Earth finishes loading and paints its
 * first frame (with a 6-second safety timeout so slow networks never block).
 */
export default function GlobalPlanet() {
  const pathname = usePathname();
  const mode = pathname === "/" ? "hero" : "ambient";

  const [progress, setProgress] = useState(8);
  const [ready, setReady] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  const handleReady = useCallback(() => {
    setProgress(100);
    setReady(true);
  }, []);

  const handleProgress = useCallback((pct) => {
    setProgress((prev) => Math.max(prev, pct));
  }, []);

  // Safety timeout: never keep the visitor waiting more than 6s on slow connections
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      setProgress(100);
      setReady(true);
    }, 6000);
    return () => clearTimeout(fallbackTimer);
  }, []);

  // Unmount overlay cleanly after the 650ms fade-out completes
  useEffect(() => {
    if (!ready) return;
    const hideTimer = setTimeout(() => {
      setUnmounted(true);
    }, 650);
    return () => clearTimeout(hideTimer);
  }, [ready]);

  return (
    <>
      <PlanetCanvas
        mode={mode}
        onReady={handleReady}
        onProgress={handleProgress}
      />

      {!unmounted && (
        <div
          aria-live="polite"
          aria-label="Loading EcoSort AI"
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#04060f] transition-all duration-700 ease-out ${
            ready ? "pointer-events-none opacity-0 scale-[1.02]" : "opacity-100 scale-100"
          }`}
          style={{
            background:
              "radial-gradient(60% 50% at 50% 45%, rgba(58,108,255,0.16), rgba(4,6,15,0.98) 70%), #04060f",
          }}
        >
          {/* Dual orbital ring emblem */}
          <div className="relative mb-8 flex h-28 w-28 items-center justify-center">
            {/* Outer slow blue-mint orbital ring */}
            <div className="orbit-spin-slow absolute inset-0 rounded-full border border-[rgba(150,175,230,0.22)] border-t-[#5df0a8] border-r-[#3a6cff]/70" />
            {/* Inner counter-rotating ring */}
            <div className="orbit-spin-reverse absolute inset-3 rounded-full border border-[rgba(150,175,230,0.16)] border-b-[#5df0a8]/80" />
            {/* Glowing leaf core */}
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#5df0a8]/35 bg-[#5df0a8]/12 shadow-[0_0_32px_rgba(93,240,168,0.45)]">
              <Leaf className="h-6 w-6 text-[#5df0a8]" aria-hidden="true" />
            </div>
          </div>

          {/* Brand wordmark */}
          <div className="flex items-center gap-2.5 text-lg font-extrabold tracking-[0.22em] text-[#f3f6ff] uppercase">
            <span>ECOSORT AI</span>
          </div>

          {/* Thin mint progress bar */}
          <div className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#3a6cff] via-[#2fd38a] to-[#5df0a8] transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </>
  );
}
