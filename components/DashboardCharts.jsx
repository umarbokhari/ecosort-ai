"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import {
  Camera,
  Recycle,
  Sparkles,
  Gauge,
  CalendarCheck,
  Loader2,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/**
 * Interactive Impact Dashboard charts & KPI cards powered by Recharts.
 * Fetches GET /api/stats for the logged-in user and handles loading,
 * empty ("No scans yet"), and error states cleanly.
 */
export default function DashboardCharts() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchStats() {
      try {
        const res = await fetch("/api/stats");
        const data = await res.json();
        if (cancelled) return;

        if (!res.ok) {
          setError(data.error || "Could not load your dashboard stats.");
          return;
        }
        setError("");
        setStats(data);
      } catch {
        if (!cancelled) {
          setError("Network error while loading dashboard statistics.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchStats();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading your environmental impact...
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="error" className="flex flex-wrap items-center justify-between gap-3">
        <span>{error}</span>
        <Button size="sm" variant="outline" onClick={handleRetry}>
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      </Alert>
    );
  }

  if (!stats || stats.totalScans === 0) {
    return (
      <Card className="py-12 text-center">
        <CardContent className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
            <Recycle className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">
            Your impact dashboard is ready!
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            You haven&apos;t scanned any waste items yet. Upload or snap your first
            photo to see your recycling rate, category breakdown, and 14-day trend.
          </p>
          <Link href="/scan">
            <Button>
              <Camera className="h-4 w-4" />
              Scan Your First Item
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const kpis = [
    {
      label: "Total Scans",
      value: stats.totalScans,
      sub: `${stats.recyclableCount} recyclable / compostable`,
      icon: Sparkles,
    },
    {
      label: "Recycling Rate",
      value: `${stats.recyclingRate}%`,
      sub: "Items sorted into recyclable bins",
      icon: Recycle,
    },
    {
      label: "Avg. AI Confidence",
      value: `${stats.avgConfidencePct}%`,
      sub: "Across all verified scans",
      icon: Gauge,
    },
    {
      label: "Scans Left Today",
      value: `${stats.remainingToday} / ${stats.dailyLimit}`,
      sub: `${stats.scansToday} used today`,
      icon: CalendarCheck,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 4 KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardDescription className="font-medium">{item.label}</CardDescription>
                <Icon className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">{item.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{item.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Scans per Category (BarChart) */}
        <Card>
          <CardHeader>
            <CardTitle>Scans by Waste Category</CardTitle>
            <CardDescription>
              Which materials you sort most often.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.byCategory}
                margin={{ top: 8, right: 12, left: -16, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(150,175,230,0.12)" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#9aa6c4" }}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={48}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#9aa6c4" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(10,16,34,0.92)",
                    border: "1px solid rgba(150,175,230,0.22)",
                    borderRadius: "12px",
                    color: "#f3f6ff",
                  }}
                />
                <Bar dataKey="count" name="Scans" fill="#5df0a8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 14-Day Trend (AreaChart) */}
        <Card>
          <CardHeader>
            <CardTitle>14-Day Sorting Trend</CardTitle>
            <CardDescription>
              Daily total scans vs. recyclable/compostable items.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={stats.dailyTrend}
                margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(150,175,230,0.12)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9aa6c4" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#9aa6c4" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(10,16,34,0.92)",
                    border: "1px solid rgba(150,175,230,0.22)",
                    borderRadius: "12px",
                    color: "#f3f6ff",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total Scans"
                  stroke="#3a6cff"
                  fill="rgba(58,108,255,0.22)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="recyclable"
                  name="Recyclable"
                  stroke="#5df0a8"
                  fill="rgba(93,240,168,0.22)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Scans Strip */}
      {stats.recentScans?.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Scans</CardTitle>
              <CardDescription>Your latest sorted items.</CardDescription>
            </div>
            <Link href="/history">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-3">
              {stats.recentScans.map((scan) => (
                <Link
                  key={scan.id}
                  href={`/scans/${scan.id}`}
                  className="flex items-center gap-3 rounded-lg border border-border p-2.5 transition-colors hover:bg-muted/50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={scan.imageUrl}
                    alt={scan.itemName}
                    className="h-14 w-14 shrink-0 rounded-md object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {scan.itemName}
                    </p>
                    <Badge
                      variant={scan.recyclable ? "secondary" : "outline"}
                      className="mt-1"
                    >
                      {scan.category}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
