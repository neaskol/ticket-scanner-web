import { describe, it, expect } from "vitest";
import { validateEmail, getPasswordStrength, validateAmount } from "@/lib/utils/validators";

describe("validateEmail", () => {
  it("accepts valid email", () => {
    expect(validateEmail("test@example.com")).toBe(true);
  });

  it("accepts email with subdomain", () => {
    expect(validateEmail("user@mail.example.co")).toBe(true);
  });

  it("rejects email without @", () => {
    expect(validateEmail("testexample.com")).toBe(false);
  });

  it("rejects email without domain", () => {
    expect(validateEmail("test@")).toBe(false);
  });

  it("rejects empty string", () => {
    expect(validateEmail("")).toBe(false);
  });

  it("rejects email with spaces", () => {
    expect(validateEmail("test @example.com")).toBe(false);
  });
});

describe("getPasswordStrength", () => {
  it("returns 0 for empty password", () => {
    expect(getPasswordStrength("")).toBe(0);
  });

  it("returns 0 for very short password", () => {
    expect(getPasswordStrength("abc")).toBe(0);
  });

  it("returns 1 for 6+ char lowercase only", () => {
    expect(getPasswordStrength("abcdef")).toBe(1);
  });

  it("returns 2 for 10+ char lowercase only", () => {
    expect(getPasswordStrength("abcdefghij")).toBe(2);
  });

  it("returns higher score for mixed case + numbers", () => {
    expect(getPasswordStrength("Abcdef1")).toBe(3);
  });

  it("returns 4 for strong password with special chars", () => {
    expect(getPasswordStrength("Abcdefgh1!")).toBe(4);
  });

  it("caps at 4", () => {
    expect(getPasswordStrength("AbcDefGh123!@#$")).toBe(4);
  });
});

describe("validateAmount", () => {
  it("accepts positive number", () => {
    expect(validateAmount("42.50")).toBe(true);
  });

  it("accepts zero", () => {
    expect(validateAmount("0")).toBe(true);
  });

  it("accepts integer", () => {
    expect(validateAmount("100")).toBe(true);
  });

  it("rejects negative number", () => {
    expect(validateAmount("-5")).toBe(false);
  });

  it("rejects non-numeric string", () => {
    expect(validateAmount("abc")).toBe(false);
  });

  it("rejects empty string", () => {
    expect(validateAmount("")).toBe(false);
  });
});
