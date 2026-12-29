import { describe, it, expect } from "vitest";
import { z } from "zod";
import { optionalNonEmpty } from "./helpers";

describe("optionalNonEmpty", () => {
  const schema = optionalNonEmpty(z.string().email("Enter a valid email"));

  it("treats an empty string as absent", () => {
    const result = schema.safeParse("");
    expect(result.success).toBe(true);
    expect(result.success && result.data).toBeUndefined();
  });

  // Regression test: FormData.get() returns null (not "") for a field a
  // leaner form (e.g. Quick Inquiry) never rendered at all, and .optional()
  // alone doesn't tolerate null -- this broke every non-Contact inquiry form.
  it("treats null as absent, the same as an empty string", () => {
    const result = schema.safeParse(null);
    expect(result.success).toBe(true);
    expect(result.success && result.data).toBeUndefined();
  });

  it("treats undefined as absent", () => {
    const result = schema.safeParse(undefined);
    expect(result.success).toBe(true);
  });

  it("passes through a valid value", () => {
    const result = schema.safeParse("real@example.com");
    expect(result.success).toBe(true);
    expect(result.success && result.data).toBe("real@example.com");
  });

  // Regression test: wrapping with .optional().or(z.literal("")) turned this
  // into a union, which reported a generic "Invalid input" instead of the
  // inner schema's own message on a real but invalid value.
  it("surfaces the inner schema's own message for an invalid value", () => {
    const result = schema.safeParse("not-an-email");
    expect(result.success).toBe(false);
    expect(result.success || result.error.issues[0].message).toBe("Enter a valid email");
  });
});
