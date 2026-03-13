import { describe, it, expect, vi } from "vitest";

// Mock the env var before importing
vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://test.supabase.co");

const { getPublicImageUrl } = await import("@/lib/utils/image");

describe("getPublicImageUrl", () => {
  it("returns empty string for empty path", () => {
    expect(getPublicImageUrl("")).toBe("");
  });

  it("returns full URL as-is if already an HTTP URL", () => {
    const url = "https://example.com/image.jpg";
    expect(getPublicImageUrl(url)).toBe(url);
  });

  it("constructs public URL from relative path", () => {
    expect(getPublicImageUrl("user123/receipt.jpg")).toBe(
      "https://test.supabase.co/storage/v1/object/public/receipt-images/user123/receipt.jpg"
    );
  });

  it("handles path with timestamp prefix", () => {
    const path = "abc-123/1710000000_receipt.jpg";
    expect(getPublicImageUrl(path)).toBe(
      "https://test.supabase.co/storage/v1/object/public/receipt-images/abc-123/1710000000_receipt.jpg"
    );
  });
});
