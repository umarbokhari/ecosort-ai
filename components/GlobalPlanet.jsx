"use client";

import { usePathname } from "next/navigation";
import PlanetCanvas from "@/components/PlanetCanvas";

/**
 * Mounts the 3D WebGL Earth once in the root layout so it stays visible and
 * smoothly transitions across every page — both before and after signing in.
 * - On "/" (landing page): full scroll-choreographed "hero" mode + Lenis smooth scroll
 * - On all app pages (/dashboard, /scan, /history, /settings, /login, /register):
 *   calm "ambient" spinning Earth behind the glassmorphism UI
 */
export default function GlobalPlanet() {
  const pathname = usePathname();
  const mode = pathname === "/" ? "hero" : "ambient";
  return <PlanetCanvas mode={mode} />;
}
