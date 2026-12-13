import { SignJWT, jwtVerify } from "jose";

/**
 * Pure JWT session utilities using `jose`.
 * Kept separate from Mongoose/bcrypt so it can safely run in Next.js proxy.js
 * as well as Node.js API route handlers.
 */
export const SESSION_COOKIE_NAME = "ecosort_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "AUTH_SECRET is missing or too short (use at least 32 characters in .env.local)."
    );
  }
  return new TextEncoder().encode(secret);
}

/**
 * Signs a JWT containing the minimal safe user payload.
 */
export async function signSessionToken(user) {
  return new SignJWT({
    sub: String(user.id),
    email: user.email,
    name: user.name,
    preferredLanguage: user.preferredLanguage || "en",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

/**
 * Verifies a JWT string and returns the decoded user payload, or null if invalid/expired.
 */
export async function verifySessionToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload?.sub) return null;
    return {
      id: String(payload.sub),
      email: String(payload.email || ""),
      name: String(payload.name || ""),
      preferredLanguage: payload.preferredLanguage === "ur" ? "ur" : "en",
    };
  } catch {
    return null;
  }
}
