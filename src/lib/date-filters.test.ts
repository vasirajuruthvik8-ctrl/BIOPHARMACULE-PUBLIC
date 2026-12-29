import { describe, it, expect } from "vitest";
import { formatTimestamp } from "./date-filters";

describe("formatTimestamp", () => {
  // Regression test: this previously formatted in the server's own runtime
  // timezone (UTC on Vercel) instead of IST, showing admins the wrong time
  // for every inquiry -- see the timeZone: "Asia/Kolkata" fix in date-filters.ts.
  it("renders in IST regardless of the runtime's own timezone", () => {
    const result = formatTimestamp(new Date("2026-08-24T12:13:02.163Z"));

    expect(result).toContain("05:43:02");
    expect(result.toLowerCase()).toContain("pm");
    expect(result).not.toContain("12:13");
  });
});
