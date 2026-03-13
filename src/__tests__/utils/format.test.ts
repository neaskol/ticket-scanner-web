import { describe, it, expect } from "vitest";
import { formatNumber, getCurrencySymbol, formatAmount } from "@/lib/utils/format";

describe("formatNumber", () => {
  it("formats with French locale by default (space separator, comma decimal)", () => {
    const result = formatNumber(1234.56);
    // French uses narrow no-break space (U+202F) as group separator
    expect(result).toMatch(/1[\s\u202F]234,56/);
  });

  it("formats with English locale (comma separator, dot decimal)", () => {
    expect(formatNumber(1234.56, "en")).toBe("1,234.56");
  });

  it("formats with Spanish locale (comma decimal)", () => {
    const result = formatNumber(1234.56, "es");
    // jsdom may or may not include group separator depending on ICU data
    expect(result).toContain("1234,56");
  });

  it("formats zero", () => {
    expect(formatNumber(0)).toBe("0,00");
  });

  it("adds trailing zeros", () => {
    expect(formatNumber(5, "en")).toBe("5.00");
  });
});

describe("getCurrencySymbol", () => {
  it("returns EUR symbol", () => {
    expect(getCurrencySymbol("EUR")).toBe("€");
  });

  it("returns USD symbol", () => {
    expect(getCurrencySymbol("USD")).toBe("$");
  });

  it("returns GBP symbol", () => {
    expect(getCurrencySymbol("GBP")).toBe("£");
  });

  it("returns MGA symbol", () => {
    expect(getCurrencySymbol("MGA")).toBe("Ar");
  });

  it("returns code itself for unknown currency", () => {
    expect(getCurrencySymbol("XYZ")).toBe("XYZ");
  });
});

describe("formatAmount", () => {
  it("combines formatted number and currency symbol", () => {
    const result = formatAmount(42.5, "EUR");
    expect(result).toMatch(/42,50 €/);
  });

  it("uses English locale formatting", () => {
    expect(formatAmount(42.5, "USD", "en")).toBe("42.50 $");
  });

  it("handles zero amount", () => {
    expect(formatAmount(0, "EUR", "en")).toBe("0.00 €");
  });
});
