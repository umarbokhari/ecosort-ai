import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Scan from "@/models/Scan";
import { getDisposalRule } from "@/lib/disposalRules";

const DAILY_LIMIT = 20;

/**
 * GET /api/stats
 * Aggregates environmental impact metrics strictly for the logged-in user:
 * - Total scans, recycling rate %, average confidence %, scans remaining today
 * - Breakdown by waste category (for Recharts bar chart)
 * - 14-day daily scan trend (for Recharts area chart)
 * - 3 most recent scans
 */
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in." }, { status: 401 });
    }

    await connectDB();

    const userObjectId = new mongoose.Types.ObjectId(user.id);
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const fourteenDaysAgo = new Date(startOfToday);
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);

    // Run independent MongoDB queries in parallel for fast response times
    const [summaryAgg, categoryAgg, trendAgg, scansToday, recentDocs] =
      await Promise.all([
        Scan.aggregate([
          { $match: { userId: userObjectId } },
          {
            $group: {
              _id: null,
              totalScans: { $sum: 1 },
              recyclableCount: {
                $sum: { $cond: ["$recyclable", 1, 0] },
              },
              avgConfidence: { $avg: "$confidence" },
            },
          },
        ]),
        Scan.aggregate([
          { $match: { userId: userObjectId } },
          {
            $group: {
              _id: "$category",
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
        ]),
        Scan.aggregate([
          {
            $match: {
              userId: userObjectId,
              createdAt: { $gte: fourteenDaysAgo },
            },
          },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
              },
              total: { $sum: 1 },
              recyclable: {
                $sum: { $cond: ["$recyclable", 1, 0] },
              },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        Scan.countDocuments({
          userId: userObjectId,
          createdAt: { $gte: startOfToday },
        }),
        Scan.find({ userId: userObjectId })
          .sort({ createdAt: -1 })
          .limit(3)
          .lean(),
      ]);

    const summary = summaryAgg[0] || {
      totalScans: 0,
      recyclableCount: 0,
      avgConfidence: 0,
    };

    const recyclingRate =
      summary.totalScans > 0
        ? Math.round((summary.recyclableCount / summary.totalScans) * 100)
        : 0;

    const avgConfidencePct =
      summary.totalScans > 0
        ? Math.round((summary.avgConfidence || 0) * 100)
        : 0;

    const byCategory = categoryAgg.map((row) => {
      const rule = getDisposalRule(row._id, user.preferredLanguage);
      return {
        category: row._id,
        label: rule.label,
        count: row.count,
        recyclable: rule.recyclable,
      };
    });

    // Fill every day in the last 14 days so the trend chart has no gaps
    const trendMap = new Map(trendAgg.map((d) => [d._id, d]));
    const dailyTrend = [];
    for (let i = 0; i < 14; i++) {
      const dateObj = new Date(fourteenDaysAgo);
      dateObj.setDate(fourteenDaysAgo.getDate() + i);
      const isoKey = dateObj.toISOString().slice(0, 10);
      const label = dateObj.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      const hit = trendMap.get(isoKey);
      dailyTrend.push({
        date: label,
        total: hit ? hit.total : 0,
        recyclable: hit ? hit.recyclable : 0,
      });
    }

    const recentScans = recentDocs.map((s) => ({
      id: String(s._id),
      imageUrl: s.imageUrl,
      itemName: s.itemName,
      category: s.category,
      recyclable: s.recyclable,
      binName: s.binName,
      createdAt: s.createdAt,
    }));

    return NextResponse.json({
      totalScans: summary.totalScans,
      recyclableCount: summary.recyclableCount,
      recyclingRate,
      avgConfidencePct,
      scansToday,
      remainingToday: Math.max(0, DAILY_LIMIT - scansToday),
      dailyLimit: DAILY_LIMIT,
      byCategory,
      dailyTrend,
      recentScans,
    });
  } catch (error) {
    console.error("GET /api/stats error:", error);
    return NextResponse.json(
      { error: "Unable to load dashboard statistics right now." },
      { status: 500 }
    );
  }
}
