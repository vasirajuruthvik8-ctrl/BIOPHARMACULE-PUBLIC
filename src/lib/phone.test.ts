import { describe, it, expect } from "vitest";
import { combinePhone, splitPhone, PHONE_REGEX } from "./phone";

describe("combinePhone", () => {
  it("joins a known dial code and number", () => {
    expect(combinePhone("+91", "9876543210")).toBe("+91 9876543210");
  });

  it("returns an empty string when the number is blank", () => {
    expect(combinePhone("+91", "  ")).toBe("");
  });

  it("falls back to the default dial code for an unrecognized one", () => {
    expect(combinePhone("+999999", "9876543210")).toBe("+91 9876543210");
  });
});

describe("splitPhone", () => {
  it("reverses combinePhone's output", () => {
    expect(splitPhone("+91 9876543210")).toEqual({ dialCode: "+91", number: "9876543210" });
  });

  it("defaults to +91 with an empty number for null/undefined", () => {
    expect(splitPhone(null)).toEqual({ dialCode: "+91", number: "" });
    expect(splitPhone(undefined)).toEqual({ dialCode: "+91", number: "" });
  });

  it("falls back to +91 for a value with no recognizable dial code", () => {
    expect(splitPhone("9876543210")).toEqual({ dialCode: "+91", number: "9876543210" });
  });
});

describe("PHONE_REGEX", () => {
  it("matches combinePhone's output shape", () => {
    expect(PHONE_REGEX.test(combinePhone("+91", "9876543210"))).toBe(true);
  });

  it("rejects a bare number with no dial code", () => {
    expect(PHONE_REGEX.test("9876543210")).toBe(false);
  });
});
