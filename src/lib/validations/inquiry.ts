import { z } from "zod";
import { UNIT_OF_MEASURE } from "@/lib/units";
import { PHONE_REGEX } from "@/lib/phone";
import { optionalNonEmpty } from "@/lib/validations/helpers";

export const contactFieldsSchema = z.object({
  name: z.string().min(1, "Name is required").max(160),
  company: optionalNonEmpty(z.string().max(160, "Company name is too long")),
  email: z.email("Enter a valid email address"),
  phone: optionalNonEmpty(z.string().regex(PHONE_REGEX, "Enter a valid phone number")),
  country: optionalNonEmpty(z.string().max(80, "Country name is too long")),
  message: optionalNonEmpty(z.string().max(4000, "Message is too long")),
});

const unitOfMeasureSchema = z.enum(UNIT_OF_MEASURE);

const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().positive("Quantity must be greater than 0"),
  unit: unitOfMeasureSchema,
});

export const cartSubmitSchema = z.object({
  contact: contactFieldsSchema,
  items: z.array(cartItemSchema).min(1, "Your cart is empty"),
});

export const standaloneInquirySchema = z.object({
  ...contactFieldsSchema.shape,
  message: z.string().min(1, "Message is required").max(4000, "Message is too long"),
  productId: optionalNonEmpty(z.string()),
  product: optionalNonEmpty(z.string().max(200, "Product name is too long")),
  casNumber: optionalNonEmpty(z.string().max(60, "CAS number is too long")),
  quantity: optionalNonEmpty(z.string().max(60, "Quantity is too long")),
});
