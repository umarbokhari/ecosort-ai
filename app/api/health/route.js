import { NextResponse } from "next/server";

/**
 * GET /api/health
 * Lightweight health-check endpoint to verify the app is live on Vercel
 * and report whether required environment variables are configured
 * (without ever exposing secret values).
 */
export async function GET() {
  return NextResponse.json({
    ok: true,
    app: "EcoSort AI",
    timestamp: new Date().toISOString(),
    configured: {
      database: Boolean(process.env.MONGODB_URI),
      auth: Boolean(process.env.AUTH_SECRET),
      ai: Boolean(process.env.AI_API_KEY),
      blobStorage: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    },
  });
}
