import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "@/lib/session";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

const BCRYPT_COST = 10;

/**
 * Hashes a plain-text password with bcrypt (cost 10).
 * Never log or store the plain-text password.
 */
export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_COST);
}

/**
 * Compares a plain-text password against a stored bcrypt hash.
 */
export async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}

/**
 * Stores the signed JWT in an HTTP-only cookie so JavaScript in the browser
 * cannot steal the token via XSS.
 */
export async function setSessionCookie(user) {
  const token = await signSessionToken(user);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

/**
 * Clears the session cookie on logout.
 */
export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Reads and verifies the current session cookie without querying MongoDB.
 * Fast and safe for layouts/headers.
 */
export async function getSessionFromCookie() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

/**
 * Verifies the session cookie AND loads the fresh user record from MongoDB.
 * Use this in protected API routes so deleted accounts or updated settings
 * are always reflected immediately.
 */
export async function getCurrentUser() {
  const session = await getSessionFromCookie();
  if (!session) return null;

  await connectDB();
  const user = await User.findById(session.id).lean();
  if (!user) return null;

  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    preferredLanguage: user.preferredLanguage || "en",
    createdAt: user.createdAt,
  };
}
