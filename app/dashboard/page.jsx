import Link from "next/link";
import { redirect } from "next/navigation";
import { Camera } from "lucide-react";
import { getSessionFromCookie } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import DashboardCharts from "@/components/DashboardCharts";

/**
 * Protected Impact Dashboard (/dashboard)
 * Displays the logged-in user's environmental stats, Recharts visualizations,
 * and quick links to start a new scan.
 */
export default async function DashboardPage() {
  const user = await getSessionFromCookie();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Impact Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Welcome back, <span className="font-medium text-foreground">{user.name}</span>{" "}
            &middot; Language:{" "}
            <span className="font-medium text-foreground">
              {user.preferredLanguage === "ur" ? "Urdu (اردو)" : "English"}
            </span>
          </p>
        </div>

        <Link href="/scan">
          <Button>
            <Camera className="h-4 w-4" />
            New Waste Scan
          </Button>
        </Link>
      </div>

      <DashboardCharts />
    </div>
  );
}
