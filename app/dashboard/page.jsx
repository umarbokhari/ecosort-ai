import Link from "next/link";
import { redirect } from "next/navigation";
import { Camera, History, Settings } from "lucide-react";
import { getSessionFromCookie } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Protected Dashboard page (/dashboard)
 * Currently a clean authenticated landing view; Recharts impact charts
 * will be wired up in the Dashboard feature step.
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
            Welcome, {user.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Preferred language:{" "}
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

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Scan an Item</CardTitle>
            <CardDescription>Upload or snap a waste photo for AI sorting.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/scan">
              <Button variant="secondary" className="w-full">
                <Camera className="h-4 w-4" />
                Open Scanner
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Scan History</CardTitle>
            <CardDescription>Review or delete your past waste scans.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/history">
              <Button variant="outline" className="w-full">
                <History className="h-4 w-4" />
                View History
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Language &amp; Profile</CardTitle>
            <CardDescription>Switch between English and Urdu advice.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/settings">
              <Button variant="outline" className="w-full">
                <Settings className="h-4 w-4" />
                Open Settings
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
