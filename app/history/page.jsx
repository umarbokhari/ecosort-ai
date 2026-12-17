"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  Trash2,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllCategories, getDisposalRule } from "@/lib/disposalRules";

const CATEGORIES = getAllCategories("en");

/**
 * Scan History page (/history)
 * - Loads paginated scans strictly for the logged-in user (GET /api/scans)
 * - Supports search by item name and category filter
 * - Supports inline delete confirmation (DELETE /api/scans/[id])
 * - Handles loading, empty, and error states cleanly
 */
export default function HistoryPage() {
  const [scans, setScans] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchScans() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "9",
        });
        if (category) params.set("category", category);
        if (activeSearch) params.set("q", activeSearch);

        const res = await fetch(`/api/scans?${params.toString()}`);
        const data = await res.json();
        if (cancelled) return;

        if (!res.ok) {
          setError(data.error || "Could not load your scan history.");
          return;
        }

        setError("");
        setScans(data.scans || []);
        setPagination(
          data.pagination || { page: 1, total: 0, totalPages: 1 }
        );
      } catch {
        if (!cancelled) {
          setError("Network error while loading your scan history.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchScans();
    return () => {
      cancelled = true;
    };
  }, [page, category, activeSearch, reloadKey]);

  function triggerReload() {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setPage(1);
    setActiveSearch(searchInput.trim());
  }

  function handleCategoryChange(nextCategory) {
    setLoading(true);
    setCategory(nextCategory);
    setPage(1);
  }

  async function handleDelete(scanId) {
    setDeletingId(scanId);
    setError("");
    try {
      const res = await fetch(`/api/scans/${scanId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not delete this scan.");
        return;
      }
      setConfirmDeleteId(null);
      if (scans.length === 1 && page > 1) {
        setLoading(true);
        setPage((p) => p - 1);
      } else {
        triggerReload();
      }
    } catch {
      setError("Network error while deleting the scan.");
    } finally {
      setDeletingId(null);
    }
  }

  const hasFilters = Boolean(category || activeSearch);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Scan History
          </h1>
          <p className="text-sm text-muted-foreground">
            {pagination.total} saved {pagination.total === 1 ? "scan" : "scans"} in
            your account.
          </p>
        </div>

        <Link href="/scan">
          <Button>
            <Camera className="h-4 w-4" />
            New Scan
          </Button>
        </Link>
      </div>

      {/* Search & Category Filter */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col gap-3 rounded-[18px] border border-[rgba(150,175,230,0.14)] bg-[rgba(12,18,38,0.62)] p-4 backdrop-blur-xl sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7796]" />
          <Input
            type="text"
            placeholder="Search by item name (e.g. bottle, peel)..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-10"
          />
        </div>

        <select
          aria-label="Filter by waste category"
          value={category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="flex h-11 rounded-xl border border-[rgba(150,175,230,0.2)] bg-[rgba(6,10,24,0.75)] px-3.5 py-2 text-sm text-[#f3f6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5df0a8]/70 sm:w-52"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat.category} value={cat.category}>
              {cat.label}
            </option>
          ))}
        </select>

        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {/* Error State */}
      {error && (
        <Alert variant="error" className="flex flex-wrap items-center justify-between gap-3">
          <span>{error}</span>
          <Button type="button" size="sm" variant="outline" onClick={triggerReload}>
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </Alert>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          Loading your scans...
        </div>
      ) : scans.length === 0 ? (
        /* Empty State */
        <Card className="py-12 text-center">
          <CardContent className="flex flex-col items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
              <Camera className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">
              {hasFilters ? "No scans match your filter" : "No scans yet"}
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">
              {hasFilters
                ? "Try clearing your search or choosing a different waste category."
                : "Upload or snap a photo of a waste item to see your first AI disposal guide here."}
            </p>
            {hasFilters ? (
              <Button
                variant="outline"
                onClick={() => {
                  setLoading(true);
                  setSearchInput("");
                  setActiveSearch("");
                  setCategory("");
                  setPage(1);
                }}
              >
                Clear Filters
              </Button>
            ) : (
              <Link href="/scan">
                <Button>
                  <Camera className="h-4 w-4" />
                  Scan Your First Item
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        /* Scan Grid */
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {scans.map((scan) => {
              const rule = getDisposalRule(scan.category, "en");
              const confidencePct = Math.round((scan.confidence || 0) * 100);
              const isConfirming = confirmDeleteId === scan.id;
              const isDeleting = deletingId === scan.id;

              return (
                <Card key={scan.id} className="flex flex-col overflow-hidden">
                  <Link href={`/scans/${scan.id}`} className="block bg-muted/40">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={scan.imageUrl}
                      alt={scan.itemName}
                      className="h-44 w-full object-cover transition-transform hover:scale-[1.02]"
                    />
                  </Link>

                  <CardHeader className="pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="secondary">{rule.label}</Badge>
                      <span className="text-xs font-medium text-muted-foreground">
                        {confidencePct}% match
                      </span>
                    </div>
                    <CardTitle className="mt-1 line-clamp-1 text-base">
                      {scan.itemName}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="flex-1 text-xs text-muted-foreground space-y-1">
                    <p className="line-clamp-1 font-medium text-foreground">
                      {scan.binName}
                    </p>
                    <p>{new Date(scan.createdAt).toLocaleDateString()}</p>
                  </CardContent>

                  <CardFooter className="flex items-center justify-between gap-2 border-t border-border pt-3">
                    {isConfirming ? (
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-xs font-medium text-destructive">
                          Delete scan?
                        </span>
                        <div className="flex gap-1.5">
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={isDeleting}
                            onClick={() => handleDelete(scan.id)}
                          >
                            {isDeleting ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              "Confirm"
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Link href={`/scans/${scan.id}`}>
                          <Button size="sm" variant="secondary">
                            <ExternalLink className="h-3.5 w-3.5" />
                            View Advice
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(scan.id)}
                          className="text-muted-foreground hover:text-destructive"
                          aria-label={`Delete ${scan.itemName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => {
                  setLoading(true);
                  setPage((p) => Math.max(1, p - 1));
                }}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => {
                  setLoading(true);
                  setPage((p) => p + 1);
                }}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
