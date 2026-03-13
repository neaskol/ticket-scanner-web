import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { checkRateLimit, resetRateLimit, RateLimits } from "@/lib/utils/rate-limiter";

describe("checkRateLimit", () => {
  beforeEach(() => {
    // Reset by clearing any existing keys
    resetRateLimit("test");
    resetRateLimit("login");
    resetRateLimit("signup");
    resetRateLimit("scanner");
    resetRateLimit("password-reset");
  });

  it("allows first attempt", () => {
    const result = checkRateLimit("test", 3, 10_000);
    expect(result.allowed).toBe(true);
  });

  it("allows up to maxAttempts", () => {
    checkRateLimit("test", 3, 10_000);
    checkRateLimit("test", 3, 10_000);
    const result = checkRateLimit("test", 3, 10_000);
    expect(result.allowed).toBe(true);
  });

  it("blocks after maxAttempts exceeded", () => {
    checkRateLimit("test", 2, 10_000);
    checkRateLimit("test", 2, 10_000);
    const result = checkRateLimit("test", 2, 10_000);
    expect(result.allowed).toBe(false);
    if (!result.allowed) {
      expect(result.retryAfterMs).toBeGreaterThan(0);
      expect(result.retryAfterMs).toBeLessThanOrEqual(10_000);
    }
  });

  it("allows again after window expires", () => {
    vi.useFakeTimers();
    checkRateLimit("test", 1, 1_000);

    // Should be blocked
    expect(checkRateLimit("test", 1, 1_000).allowed).toBe(false);

    // Advance past window
    vi.advanceTimersByTime(1_001);
    expect(checkRateLimit("test", 1, 1_000).allowed).toBe(true);

    vi.useRealTimers();
  });
});

describe("resetRateLimit", () => {
  it("clears limit for a key", () => {
    checkRateLimit("test", 1, 10_000);
    // Now blocked
    expect(checkRateLimit("test", 1, 10_000).allowed).toBe(false);

    resetRateLimit("test");
    // Now allowed again
    expect(checkRateLimit("test", 1, 10_000).allowed).toBe(true);
  });
});

describe("RateLimits presets", () => {
  beforeEach(() => {
    resetRateLimit("login");
    resetRateLimit("signup");
    resetRateLimit("scanner");
    resetRateLimit("password-reset");
  });

  it("login allows 5 attempts", () => {
    for (let i = 0; i < 5; i++) {
      expect(RateLimits.login().allowed).toBe(true);
    }
    expect(RateLimits.login().allowed).toBe(false);
  });

  it("signup allows 3 attempts", () => {
    for (let i = 0; i < 3; i++) {
      expect(RateLimits.signup().allowed).toBe(true);
    }
    expect(RateLimits.signup().allowed).toBe(false);
  });

  it("scanner allows 1 attempt", () => {
    expect(RateLimits.scanner().allowed).toBe(true);
    expect(RateLimits.scanner().allowed).toBe(false);
  });

  it("passwordReset allows 3 attempts", () => {
    for (let i = 0; i < 3; i++) {
      expect(RateLimits.passwordReset().allowed).toBe(true);
    }
    expect(RateLimits.passwordReset().allowed).toBe(false);
  });
});
