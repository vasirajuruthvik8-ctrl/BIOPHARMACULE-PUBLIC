import { z } from "zod";

export const adminCreateSchema = z.object({
  name: z.string().max(160).optional().or(z.literal("")),
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
