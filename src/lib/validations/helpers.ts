import { z } from "zod";

// `schema.optional().or(z.literal(""))` looks right for an optional field
// submitted as "" from an empty form input, but Zod evaluates it as a union
// -- when the real value is present but invalid, the union can report a
// generic "Invalid input" instead of the specific message on `schema`. This
// converts "" to undefined before validation instead, so `schema`'s own
// message always survives.
//
// Also treats null as undefined: FormData.get() returns null (not "") for a
// field that isn't rendered at all -- e.g. the Quick Inquiry dialog has no
// Company/Product/CAS/Quantity inputs, but standaloneInquirySchema is shared
// across every inquiry form and still expects those keys. `.optional()` on
// its own only tolerates undefined, not null, so a leaner form would fail
// validation on fields it never showed the visitor in the first place.
export function optionalNonEmpty<T extends z.ZodTypeAny>(schema: T) {
  return z.preprocess((val) => (val === "" || val === null ? undefined : val), schema.optional());
}
