import { Inter } from "next/font/google";
import Navbar from "@/components/Navbar";
import GlobalPlanet from "@/components/GlobalPlanet";
import { getSessionFromCookie } from "@/lib/auth";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata = {
  title: "EcoSort AI — Sort Smarter, Not Harder",
  description:
    "AI-powered waste sorting for Pakistan — snap or upload a photo to get bin color and disposal advice in English or Urdu.",
};

export default async function RootLayout({ children }) {
  const user = await getSessionFromCookie();
  const isUrdu = user?.preferredLanguage === "ur";

  return (
    <html
      lang={isUrdu ? "ur" : "en"}
      dir={isUrdu ? "rtl" : "ltr"}
      className={`${inter.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {/* Persistent 3D WebGL Earth behind every page (before & after sign-in) */}
        <GlobalPlanet />
        <Navbar user={user} />
        <main className="relative z-10 flex-1">{children}</main>
      </body>
    </html>
  );
}
