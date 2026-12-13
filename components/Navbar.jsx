"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Leaf,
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
 * Responsive mobile-first navigation bar.
 * Receives the current `user` (or null) from the root layout so it can show
 * either auth links (Log in / Get Started) or app links (Scan / History / Dashboard / Settings).
 */
export default function Navbar({ user = null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [switchingLang, setSwitchingLang] = useState(false);

  const lang = user?.preferredLanguage || "en";
  const t = getText(lang);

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

  const navLinks = [
    { href: "/scan", label: t.nav.scan, icon: Camera },
    { href: "/history", label: t.nav.history, icon: History },
    { href: "/dashboard", label: t.nav.dashboard, icon: BarChart3 },
    { href: "/settings", label: t.nav.settings, icon: Settings },
  ];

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
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        {/* Brand logo */}
        <Link
          href={user ? "/dashboard" : "/"}
          className="flex items-center gap-2 font-bold text-lg text-foreground"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Leaf className="h-5 w-5" />
          </span>
          <span>EcoSort AI</span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {user ? (
            <>
              {navLinks.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-secondary text-secondary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleLanguage}
                disabled={switchingLang}
                className="ml-2"
                title="Switch English / Urdu"
              >
                <Languages className="h-4 w-4" />
                {lang === "ur" ? "EN" : "اردو"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                disabled={loggingOut}
                className="text-muted-foreground hover:text-destructive"
              >
                <LogOut className="h-4 w-4" />
                {t.nav.logout}
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  {t.nav.login}
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">{t.nav.register}</Button>
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border md:hidden"
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="border-t border-border bg-card px-4 py-3 md:hidden">
          {user ? (
            <div className="flex flex-col gap-1">
              <p className="px-3 py-1 text-xs text-muted-foreground">
                Signed in as <span className="font-medium text-foreground">{user.name}</span>
              </p>
              {navLinks.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-secondary text-secondary-foreground"
                        : "text-foreground hover:bg-muted"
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
                className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-foreground hover:bg-muted"
              >
                <Languages className="h-4 w-4" />
                {lang === "ur" ? "Switch to English" : "اردو میں تبدیل کریں"}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-destructive hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                {t.nav.logout}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link href="/login" onClick={() => setMenuOpen(false)}>
                <Button variant="outline" className="w-full">
                  {t.nav.login}
                </Button>
              </Link>
              <Link href="/register" onClick={() => setMenuOpen(false)}>
                <Button className="w-full">{t.nav.register}</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
