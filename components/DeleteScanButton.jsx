"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Inline-confirmed Delete button for the Scan Detail page (/scans/[id]).
 */
export default function DeleteScanButton({ scanId }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/scans/${scanId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not delete this scan.");
        return;
      }
      router.push("/history");
      router.refresh();
    } catch {
      setError("Network error while deleting.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {confirming ? (
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-destructive">Delete this scan?</span>
          <Button
            size="sm"
            variant="destructive"
            disabled={deleting}
            onClick={handleDelete}
          >
            {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Yes, Delete"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={deleting}
            onClick={() => setConfirming(false)}
          >
            Cancel
          </Button>
        </div>
      ) : (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setConfirming(true)}
          className="text-destructive hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" />
          Delete Scan
        </Button>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
