"use client";

import { useEffect } from "react";
import Link from "next/link";
import PlanetCanvas from "@/components/PlanetCanvas";
import { Button } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/i18n";

/**
 * Exact 24x24 custom SVG icons matching the Ascend visual language.
 */
function IconSvg({ name }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: name === "arrow" ? 2 : 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: name === "arrow" ? "h-[17px] w-[17px]" : "h-6 w-6",
    "aria-hidden": true,
  };

  switch (name) {
    case "workflow":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="6" height="6" rx="1.5" />
          <rect x="15" y="15" width="6" height="6" rx="1.5" />
          <path d="M6 9v3a3 3 0 0 0 3 3h3" />
        </svg>
      );
    case "analytics":
      return (
        <svg {...common}>
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="M8 16v-4" />
          <path d="M13 16V8" />
          <path d="M18 16v-7" />
        </svg>
      );
    case "leads":
      return (
        <svg {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common}>
          <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z" />
        </svg>
      );
    case "arrow":
    default:
      return (
        <svg {...common}>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      );
  }
}

const FEATURES = [
  {
    icon: "workflow",
    title: "7-Step AI Pipeline",
    description:
      "Browser 1280px compression, Zod schema validation, automatic JSON retry, and low-confidence retake protection.",
  },
  {
    icon: "analytics",
    title: "Live Impact Dashboard",
    description:
      "Real-time Recharts analytics turn every scan into your recycling rate, material breakdown, and 14-day trend.",
  },
  {
    icon: "globe",
    title: "Pakistan Disposal Rules",
    description:
      "Grounded in a curated local dataset covering color-coded bins, wet/dry sorting, raddi, and kabaria recycling.",
  },
  {
    icon: "bolt",
    title: "English & Urdu (RTL)",
    description:
      "Switch seamlessly between clear English and natural Pakistani Urdu with full right-to-left interface support.",
  },
  {
    icon: "shield",
    title: "Private & Protected",
    description:
      "Bcrypt password hashing, HTTP-only JWT cookies, 20 scans/day rate limits, and strict per-user data isolation.",
  },
  {
    icon: "leads",
    title: "Accuracy Feedback Loop",
    description:
      "Rate every scan with 'Was this correct?' saved to MongoDB, backed by a 30+ image evaluation harness.",
  },
];

const CATEGORIES_STRIP = [
  "Plastic",
  "Paper",
  "Glass",
  "Metal",
  "Organic",
  "E-Waste",
  "Hazardous",
  "General",
];

const BAR_HEIGHTS = [62, 88, 47, 95, 71, 80, 58];

const DASH_ROWS = [
  { label: "Plastic & PET", width: "90%" },
  { label: "Paper & Box", width: "72%" },
  { label: "Organic", width: "48%" },
  { label: "Metal & Glass", width: "34%" },
];

const STATS = [
  { value: "8 Bins", label: "Pakistan waste categories covered" },
  { value: "< 3s", label: "Average AI vision classification" },
  { value: "EN + اردو", label: "Bilingual disposal guidance" },
  { value: "20/day", label: "Protected per-user AI quota" },
];

export default function LandingClient({ isLoggedIn = false }) {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll("[data-reveal]"));
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const primaryHref = isLoggedIn ? "/scan" : "/register";
  const secondaryHref = isLoggedIn ? "/dashboard" : "/login";
  const currentYear = new Date().getFullYear();

  return (
    <>
      <PlanetCanvas mode="hero" />

      <div className="ascend-page" id="top">
        {/* ==================== SECTION 1: HERO ==================== */}
        <section className="ascend-hero">
          <div className="mx-auto flex flex-1 max-w-[1180px] flex-col items-center justify-center px-6 text-center -translate-y-[6vh] sm:-translate-y-[9vh]">
            <h1
              className="ascend-hero-title"
              data-reveal
              style={{ "--rd": "60ms" }}
            >
              Sort Smarter,
              <br />
              Not <em>Harder</em>
            </h1>

            <p
              className="mt-6 max-w-[560px] text-[clamp(16px,2vw,19px)] leading-relaxed text-[#9aa6c4]"
              data-reveal
              style={{ "--rd": "180ms" }}
            >
              Snap or upload a photo of any waste item to identify its category
              and get Pakistan-specific bin &amp; recycling advice in English or
              Urdu — all in one AI command center.
            </p>

            <div
              className="mt-9 flex w-full max-w-md flex-wrap items-center justify-center gap-3.5 sm:max-w-none"
              data-reveal
              style={{ "--rd": "300ms" }}
            >
              <Link href={primaryHref} className="flex-1 sm:flex-none">
                <Button size="lg" className="w-full sm:w-auto">
                  {isLoggedIn ? "Open AI Scanner" : "Start Sorting Free"}
                  <IconSvg name="arrow" />
                </Button>
              </Link>
              <Link href={secondaryHref} className="flex-1 sm:flex-none">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  {isLoggedIn ? "View Dashboard" : "Log in to Account"}
                </Button>
              </Link>
            </div>
          </div>

          {/* Categories strip (mirrors Ascend logos row) */}
          <div
            className="mx-auto w-full max-w-[1180px] px-6 pb-[clamp(36px,6vw,64px)] text-center"
            data-reveal
            style={{ "--rd": "420ms" }}
          >
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7796]">
              Instant recognition across 8 Pakistan waste categories
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-[clamp(20px,4vw,44px)] gap-y-3">
              {CATEGORIES_STRIP.map((cat) => (
                <span
                  key={cat}
                  className="text-[15px] font-bold tracking-wide text-[#6b7796] opacity-85 transition-all hover:text-[#f3f6ff] hover:opacity-100 sm:text-[17px]"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== SECTION 2: FEATURES ==================== */}
        <section className="ascend-section" id="features">
          <div className="ascend-section-head">
            <span className="ascend-eyebrow" data-reveal>
              Everything in orbit
            </span>
            <h2
              className="ascend-h2"
              data-reveal
              style={{ "--rd": "80ms" }}
            >
              One platform to sort waste smarter every day
            </h2>
            <p
              className="ascend-lead"
              data-reveal
              style={{ "--rd": "160ms" }}
            >
              Stop guessing which bin to use. EcoSort AI unifies vision
              detection, local Pakistan disposal rules, and personal impact
              tracking into one clean surface.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat, idx) => (
              <div
                key={feat.title}
                className="ascend-card"
                data-reveal
                style={{ "--rd": `${idx * 90}ms` }}
              >
                <div className="mb-5 flex h-[46px] w-[46px] items-center justify-center rounded-xl border border-[#5df0a8]/20 bg-[#5df0a8]/10 text-[#5df0a8]">
                  <IconSvg name={feat.icon} />
                </div>
                <h3 className="text-[19px] font-bold text-[#f3f6ff]">
                  {feat.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#9aa6c4]">
                  {feat.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== SECTION 3: SHOWCASE + STATS ==================== */}
        <section className="ascend-section" id="solutions">
          <div className="grid grid-cols-1 items-center gap-[clamp(36px,6vw,72px)] lg:grid-cols-[1fr_1.05fr]">
            {/* Left copy */}
            <div className="text-center lg:text-left">
              <span className="ascend-eyebrow" data-reveal>
                Built for momentum
              </span>
              <h2
                className="ascend-h2"
                data-reveal
                style={{ "--rd": "90ms" }}
              >
                See your recycling impact grow in real time
              </h2>
              <p
                className="ascend-lead"
                data-reveal
                style={{ "--rd": "180ms" }}
              >
                Every photo, every bin match, every recyclable diverted —
                tracked automatically. EcoSort AI gives households and campus
                students clear visibility into daily sorting habits.
              </p>
              <div
                className="mt-8"
                data-reveal
                style={{ "--rd": "270ms" }}
              >
                <Link href={primaryHref}>
                  <Button size="lg">
                    {isLoggedIn ? "Launch Scanner" : "Explore the Platform"}
                    <IconSvg name="arrow" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right glass dashboard mock */}
            <div
              className="ascend-dashboard"
              data-reveal
              style={{ "--rd": "160ms" }}
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#f3f6ff]">
                  Sorting Impact &middot; Live Feed
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#5df0a8]/30 bg-[#5df0a8]/10 px-3 py-1 text-xs font-semibold text-[#5df0a8]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#5df0a8]" />
                  Live
                </span>
              </div>

              {/* 7 animated bars */}
              <div className="mb-5 flex h-[150px] items-end gap-2.5 rounded-[14px] border border-[rgba(150,175,230,0.12)] bg-black/25 p-4">
                {BAR_HEIGHTS.map((h, i) => (
                  <div
                    key={i}
                    className="dash-bar"
                    style={{ "--h": `${h}%`, "--d": `${i * 90}ms` }}
                  />
                ))}
              </div>

              {/* 4 animated category fill rows */}
              <div className="space-y-3.5">
                {DASH_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[96px_1fr] items-center gap-3.5 text-[13.5px] text-[#9aa6c4] sm:grid-cols-[120px_1fr]"
                  >
                    <span className="truncate font-medium">{row.label}</span>
                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                      <div className="dash-fill" style={{ "--w": row.width }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Glass Stat Cards */}
          <div
            id="stats"
            className="mt-[clamp(56px,8vw,96px)] grid grid-cols-1 gap-[18px] xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-4"
          >
            {STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className="rounded-[18px] border border-[rgba(150,175,230,0.12)] bg-[rgba(12,18,38,0.55)] px-4 py-7 text-center backdrop-blur-md"
                data-reveal
                style={{ "--rd": `${idx * 80}ms` }}
              >
                <div className="stat-gradient-value">{stat.value}</div>
                <p className="mt-2 text-sm text-[#9aa6c4]">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== SECTION 4: CTA + FOOTER ==================== */}
        <section className="ascend-section" id="cta">
          <div className="ascend-cta-card">
            <span
              className="ascend-eyebrow"
              data-reveal
              style={{ "--rd": "60ms" }}
            >
              Ready when you are
            </span>
            <h2
              className="ascend-h2"
              data-reveal
              style={{ "--rd": "140ms" }}
            >
              Put your recycling habits on a new trajectory
            </h2>
            <p
              className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#9aa6c4] sm:text-lg"
              data-reveal
              style={{ "--rd": "220ms" }}
            >
              Create your free account in seconds. Snap a photo, get instant
              English or Urdu guidance, and track every item you divert from
              landfills.
            </p>
            <div
              className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
              data-reveal
              style={{ "--rd": "300ms" }}
            >
              <Link href={primaryHref}>
                <Button size="lg">
                  {isLoggedIn ? "Scan an Item Now" : "Start Free Right Now"}
                  <IconSvg name="arrow" />
                </Button>
              </Link>
              <Link href={secondaryHref}>
                <Button variant="outline" size="lg">
                  {isLoggedIn ? "Impact Dashboard" : "Sign In"}
                </Button>
              </Link>
            </div>
          </div>

          {/* Mandatory informational disclaimer */}
          <div className="mx-auto mt-8 max-w-[760px] rounded-2xl border border-[#5df0a8]/20 bg-[rgba(12,18,38,0.58)] px-5 py-3.5 text-center text-xs leading-relaxed text-[#9aa6c4] backdrop-blur-md">
            {UI_TEXT.en.disclaimer}
          </div>

          {/* Footer */}
          <footer className="mt-[clamp(64px,9vw,110px)] flex flex-col justify-between gap-12 border-t border-[rgba(150,175,230,0.12)] pt-12 sm:flex-row sm:flex-wrap">
            <div className="max-w-xs">
              <div className="inline-flex items-center gap-2.5 text-[18px] font-extrabold tracking-[0.16em] text-[#f3f6ff] uppercase">
                <span className="-translate-y-px text-sm text-[#5df0a8]">▲</span>
                <span>ECOSORT AI</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#9aa6c4]">
                The AI waste-sorting command center built for Pakistani
                households and campuses.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-8 sm:gap-14">
              <div>
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#6b7796]">
                  Product
                </h4>
                <ul className="space-y-2 text-sm text-[#9aa6c4]">
                  <li>
                    <a href="#features" className="hover:text-[#f3f6ff]">
                      Features
                    </a>
                  </li>
                  <li>
                    <a href="#solutions" className="hover:text-[#f3f6ff]">
                      Platform
                    </a>
                  </li>
                  <li>
                    <a href="#stats" className="hover:text-[#f3f6ff]">
                      Impact
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#6b7796]">
                  App
                </h4>
                <ul className="space-y-2 text-sm text-[#9aa6c4]">
                  <li>
                    <Link href="/scan" className="hover:text-[#f3f6ff]">
                      AI Scanner
                    </Link>
                  </li>
                  <li>
                    <Link href="/history" className="hover:text-[#f3f6ff]">
                      History
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="hover:text-[#f3f6ff]">
                      Dashboard
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#6b7796]">
                  Account
                </h4>
                <ul className="space-y-2 text-sm text-[#9aa6c4]">
                  <li>
                    <Link href="/register" className="hover:text-[#f3f6ff]">
                      Sign Up
                    </Link>
                  </li>
                  <li>
                    <Link href="/login" className="hover:text-[#f3f6ff]">
                      Log In
                    </Link>
                  </li>
                  <li>
                    <Link href="/settings" className="hover:text-[#f3f6ff]">
                      Settings
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </footer>

          <p className="mt-14 text-center text-[13px] text-[#6b7796]">
            &copy; {currentYear} EcoSort AI — Built for a cleaner planet.
          </p>
        </section>
      </div>
    </>
  );
}
