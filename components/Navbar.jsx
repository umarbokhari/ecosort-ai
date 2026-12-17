"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LogOut,
  Camera,
  History,
  BarChart3,
  Settings,
  Languages,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getText } from "@/lib/i18n";

/**
 * Ascend-inspired deep-space glassmorphism Navbar.
 * Transparent over the 3D Earth hero on "/", frosted glass on inner app pages.
 */
export default function Navbar({ user = null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [switchingLang, setSwitchingLang] = useState(false);

  const isLanding = pathname === "/";
  const lang = user?.preferredLanguage || "en";
  const t = getText(lang);

  const appLinks = [
    { href: "/scan", label: t.nav.scan, icon: Camera },
    { href: "/history", label: t.nav.history, icon: History },
    { href: "/dashboard", label: t.nav.dashboard, icon: BarChart3 },
    { href: "/settings", label: t.nav.settings, icon: Settings },
  ];

  const landingLinks = [
    { href: "#features", label: "Features" },
    { href: "#solutions", label: "Platform" },
    { href: "#stats", label: "Impact" },
    { href: "#cta", label: "Start" },
  ];

  async function handleToggleLanguage() {
    if (!user || switchingLang) return;
    setSwitchingLang(true);
    const nextLang = lang === "ur" ? "en" : "ur";
    try {
      await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: user.name, preferredLanguage: nextLang }),
      });
      router.refresh();
    } finally {
      setSwitchingLang(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setMenuOpen(false);
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header
      className={`sticky top-0 z-40 transition-colors ${
        isLanding
          ? "border-b border-transparent bg-[#04060f]/45 backdrop-blur-md"
          : "border-b border-[rgba(150,175,230,0.12)] bg-[#04060f]/80 backdrop-blur-xl"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between px-5 sm:px-6">
        {/* Brand mark matching Ascend ▲ typography */}
        <Link
          href={user ? "/dashboard" : "/"}
          className="inline-flex items-center gap-2.5 text-[18px] font-extrabold tracking-[0.16em] text-[#f3f6ff] uppercase"
        >
          <span className="-translate-y-px text-sm text-[#5df0a8]" aria-hidden="true">
            ▲
          </span>
          <span>ECOSORT AI</span>
        </Link>

        {/* Center navigation links (desktop) */}
        <nav className="hidden items-center gap-7 md:flex">
          {user ? (
            appLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#5df0a8]/15 text-[#5df0a8]"
                      : "text-[#9aa6c4] hover:text-[#f3f6ff]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })
          ) : isLanding ? (
            landingLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[14.5px] font-medium text-[#9aa6c4] transition-colors hover:text-[#f3f6ff]"
              >
                {item.label}
              </a>
            ))
          ) : (
            <Link
              href="/"
              className="text-[14.5px] font-medium text-[#9aa6c4] transition-colors hover:text-[#f3f6ff]"
            >
              Home
            </Link>
          )}
        </nav>

        {/* Right actions (desktop) */}
        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleLanguage}
                disabled={switchingLang}
                title="Switch English / Urdu"
              >
                <Languages className="h-3.5 w-3.5 text-[#5df0a8]" />
                {lang === "ur" ? "EN" : "اردو"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                disabled={loggingOut}
                className="text-[#9aa6c4] hover:text-red-300"
              >
                <LogOut className="h-4 w-4" />
                {t.nav.logout}
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  {t.nav.login}
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="outline" size="sm">
                  Sign Up
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(150,175,230,0.2)] bg-white/[0.04] text-[#f3f6ff] md:hidden"
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="border-t border-[rgba(150,175,230,0.12)] bg-[#060a18]/95 px-5 py-4 backdrop-blur-xl md:hidden">
          {user ? (
            <div className="flex flex-col gap-1.5">
              <p className="px-3 py-1 text-xs text-[#6b7796]">
                Signed in as <span className="font-semibold text-[#f3f6ff]">{user.name}</span>
              </p>
              {appLinks.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-[#5df0a8]/15 text-[#5df0a8]"
                        : "text-[#f3f6ff] hover:bg-white/[0.06]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={handleToggleLanguage}
                disabled={switchingLang}
                className="mt-1 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[#9aa6c4] hover:bg-white/[0.06] hover:text-[#f3f6ff]"
              >
                <Languages className="h-4 w-4 text-[#5df0a8]" />
                {lang === "ur" ? "Switch to English" : "اردو میں تبدیل کریں"}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-red-300 hover:bg-red-500/10"
              >
                <LogOut className="h-4 w-4" />
                {t.nav.logout}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <Link href="/login" onClick={() => setMenuOpen(false)}>
                <Button variant="outline" className="w-full">
                  {t.nav.login}
                </Button>
              </Link>
              <Link href="/register" onClick={() => setMenuOpen(false)}>
                <Button className="w-full">Start Free Right Now</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
