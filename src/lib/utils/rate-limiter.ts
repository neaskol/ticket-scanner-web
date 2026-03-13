/**
 * Simple in-memory client-side rate limiter.
 * Tracks attempts per action key and blocks when limit is exceeded.
 */

interface RateLimitEntry {
  attempts: number[];
}

const store = new Map<string, RateLimitEntry>();

/**
 * Check if an action is rate-limited.
 * @param key - Unique action identifier (e.g. "login", "scanner")
 * @param maxAttempts - Max attempts allowed in the window
 * @param windowMs - Time window in milliseconds
 * @returns { allowed: true } or { allowed: false, retryAfterMs }
 */
export function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): { allowed: true } | { allowed: false; retryAfterMs: number } {
  const now = Date.now();
  const entry = store.get(key) || { attempts: [] };

  // Remove expired attempts
  entry.attempts = entry.attempts.filter((t) => now - t < windowMs);

  if (entry.attempts.length >= maxAttempts) {
    const oldestInWindow = entry.attempts[0];
    const retryAfterMs = windowMs - (now - oldestInWindow);
    return { allowed: false, retryAfterMs };
  }

  entry.attempts.push(now);
  store.set(key, entry);
  return { allowed: true };
}

/**
 * Reset rate limit for a given key (e.g. after successful login).
 */
export function resetRateLimit(key: string): void {
  store.delete(key);
}

// Pre-configured limiters for common actions
export const RateLimits = {
  /** Login: max 5 attempts per 30 seconds */
  login: (key = "login") => checkRateLimit(key, 5, 30_000),
  /** Signup: max 3 attempts per 60 seconds */
  signup: (key = "signup") => checkRateLimit(key, 3, 60_000),
  /** Scanner: max 1 scan per 10 seconds */
  scanner: (key = "scanner") => checkRateLimit(key, 1, 10_000),
  /** Password reset: max 3 attempts per 60 seconds */
  passwordReset: (key = "password-reset") => checkRateLimit(key, 3, 60_000),
} as const;
