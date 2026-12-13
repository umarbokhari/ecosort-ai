import Link from "next/link";
import { Home, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Friendly 404 Not Found page (also shown when a user tries to access
 * a scan ID that doesn't exist or belongs to another user).
 */
export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-md items-center px-4 py-12">
      <Card className="w-full text-center">
        <CardHeader>
          <p className="text-sm font-semibold text-primary">404</p>
          <CardTitle className="text-2xl">Page not found</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            The page or scan you are looking for does not exist or is not accessible
            from your account.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/dashboard">
              <Button>
                <Home className="h-4 w-4" />
                Go to Dashboard
              </Button>
            </Link>
            <Link href="/scan">
              <Button variant="outline">
                <Camera className="h-4 w-4" />
                New Scan
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
