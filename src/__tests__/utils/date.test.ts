import { describe, it, expect, vi, afterEach } from "vitest";
import { formatDate, isDateSuspicious, startOfMonth, startOfDay } from "@/lib/utils/date";

describe("formatDate", () => {
  it("formats to French format (DD/MM/YYYY) by default", () => {
    expect(formatDate("2024-03-15")).toBe("15/03/2024");
  });

  it("formats to English format (MM/DD/YYYY)", () => {
    expect(formatDate("2024-03-15", "en")).toBe("03/15/2024");
  });

  it("formats to Spanish format (DD/MM/YYYY)", () => {
    expect(formatDate("2024-03-15", "es")).toBe("15/03/2024");
  });

  it("returns dash for empty string", () => {
    expect(formatDate("")).toBe("—");
  });
});

describe("isDateSuspicious", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns false for empty string", () => {
    expect(isDateSuspicious("")).toBe(false);
  });

  it("returns true for future date", () => {
    const future = new Date();
    future.setFullYear(future.getFullYear() + 1);
    expect(isDateSuspicious(future.toISOString().split("T")[0])).toBe(true);
  });

  it("returns true for date older than 6 months", () => {
    const old = new Date();
    old.setMonth(old.getMonth() - 7);
    expect(isDateSuspicious(old.toISOString().split("T")[0])).toBe(true);
  });

  it("returns false for recent date", () => {
    const recent = new Date();
    recent.setDate(recent.getDate() - 7);
    expect(isDateSuspicious(recent.toISOString().split("T")[0])).toBe(false);
  });

  it("returns false for today", () => {
    const today = new Date().toISOString().split("T")[0];
    expect(isDateSuspicious(today)).toBe(false);
  });
});

describe("startOfMonth", () => {
  it("returns ISO string of first day of current month", () => {
    const result = startOfMonth();
    const date = new Date(result);
    expect(date.getDate()).toBe(1);
    expect(date.getHours()).toBe(0);
    expect(date.getMinutes()).toBe(0);
  });
});

describe("startOfDay", () => {
  it("returns ISO string of start of today", () => {
    const result = startOfDay();
    const date = new Date(result);
    const now = new Date();
    expect(date.getFullYear()).toBe(now.getFullYear());
    expect(date.getMonth()).toBe(now.getMonth());
    expect(date.getDate()).toBe(now.getDate());
    expect(date.getHours()).toBe(0);
  });
});
