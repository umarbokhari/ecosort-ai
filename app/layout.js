import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import { getSessionFromCookie } from "@/lib/auth";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "EcoSort AI — Smart Waste Sorting for Pakistan",
  description:
    "Identify waste items from a photo and get disposal advice in English or Urdu.",
};

export default async function RootLayout({ children }) {
  // Read session cookie on the server so Navbar shows the right state
  // immediately without a client-side flash.
  const user = await getSessionFromCookie();
  const isUrdu = user?.preferredLanguage === "ur";

  return (
    <html
      lang={isUrdu ? "ur" : "en"}
      dir={isUrdu ? "rtl" : "ltr"}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Navbar user={user} />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border bg-card py-6 text-center text-xs text-muted-foreground">
          <div className="mx-auto max-w-5xl px-4">
            EcoSort AI &middot; Semester Project &middot; Disposal advice is for
            informational purposes only.
          </div>
        </footer>
      </body>
    </html>
  );
}
