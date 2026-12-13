import mongoose from "mongoose";

/**
 * Serverless-safe MongoDB connection helper.
 *
 * Why caching matters on Vercel:
 * Next.js API routes run as serverless functions that may be invoked many times.
 * Caching the connection on `globalThis` ensures we reuse the existing pool
 * instead of opening a new MongoDB connection on every HTTP request.
 */
const cached =
  globalThis._mongoose || (globalThis._mongoose = { conn: null, promise: null });

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Add it to .env.local (and Vercel Environment Variables)."
    );
  }

  // Return existing active connection immediately
  if (cached.conn) {
    return cached.conn;
  }

  // Create one connection promise and share it across concurrent requests
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
      })
      .then((mongooseInstance) => mongooseInstance);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Reset promise on failure so future requests can retry connecting
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
