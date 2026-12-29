import { z } from "zod";
import { PHONE_REGEX } from "@/lib/phone";
import { optionalNonEmpty } from "@/lib/validations/helpers";

export const customerSignupSchema = z.object({
  name: z.string().min(1, "Name is required").max(160),
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  company: optionalNonEmpty(z.string().max(160, "Company name is too long")),
  phone: optionalNonEmpty(z.string().regex(PHONE_REGEX, "Enter a valid phone number")),
});

export const customerLoginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const customerProfileSchema = z.object({
  name: z.string().min(1, "Name is required").max(160),
  email: z.email("Enter a valid email address"),
  company: optionalNonEmpty(z.string().max(160, "Company name is too long")),
  phone: optionalNonEmpty(z.string().regex(PHONE_REGEX, "Enter a valid phone number")),
});
