/**
 * Lightweight sliding-window rate limiter for auth endpoints (login / register).
 * Protects against brute-force password guessing without extra infrastructure.
 *
 * Note: For the 20 scans/day AI quota, we use a persistent MongoDB count query
 * (see /api/scans) so limits hold across serverless restarts.
 */
const attemptsStore =
  globalThis._authRateLimitStore || (globalThis._authRateLimitStore = new Map());

/**
 * Checks whether `key` (e.g. "login:127.0.0.1:user@example.com") has exceeded
 * `maxRequests` within `windowMs`.
 */
export function checkRateLimit(key, maxRequests = 10, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const windowStart = now - windowMs;

  const existing = attemptsStore.get(key) || [];
  const recent = existing.filter((timestamp) => timestamp > windowStart);

  if (recent.length >= maxRequests) {
    const oldestInWindow = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestInWindow + windowMs - now) / 1000)
    );
    attemptsStore.set(key, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  attemptsStore.set(key, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Extracts a best-effort client IP from Vercel / Next.js request headers.
 */
export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "unknown";
}
