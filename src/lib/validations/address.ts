import { z } from "zod";
import { PHONE_REGEX } from "@/lib/phone";

// Postal formats vary wildly by country (UK "SW1A 1AA", Canada "K1A 0B1",
// US 5-9 digits) -- India's is the one exact, well-known format (always 6
// digits), so that gets a strict check. Everywhere else just blocks obvious
// garbage (letters-only text, stray symbols) without pretending to validate
// a format this app doesn't actually know.
const GENERAL_POSTAL_CODE = /^[A-Za-z0-9][A-Za-z0-9\s-]{1,9}$/;
const INDIA_PIN_CODE = /^\d{6}$/;

export const addressSchema = z
  .object({
    label: z.string().min(1, "Label is required").max(60),
    contactName: z.string().min(1, "Contact name is required").max(160),
    contactPhone: z.string().regex(PHONE_REGEX, "Enter a valid phone number"),
    line1: z.string().min(1, "Address is required").max(200),
    line2: z.string().max(200).optional().or(z.literal("")),
    city: z.string().min(1, "City is required").max(100),
    state: z.string().min(1, "State/Province is required").max(100),
    postalCode: z.string().min(1, "Postal code is required").max(20),
    country: z.string().min(1, "Country is required"),
    isDefault: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const isIndia = data.country === "India";
    const valid = isIndia ? INDIA_PIN_CODE.test(data.postalCode) : GENERAL_POSTAL_CODE.test(data.postalCode);
    if (!valid) {
      ctx.addIssue({
        code: "custom",
        path: ["postalCode"],
        message: isIndia ? "Indian PIN codes are exactly 6 digits" : "Enter a valid postal code",
      });
    }
  });
