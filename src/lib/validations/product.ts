import { z } from "zod";
import { HAZARD_CODES } from "@/lib/hazards";

export const productSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  slug: z
    .string()
    .min(1, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  categoryId: z.string().min(1, "Category is required"),
  description: z.string().min(1, "Description is required"),
  productCode: z
    .string()
    .regex(/^[A-Za-z0-9-]+$/, "Product code can only contain letters, numbers, and hyphens")
    .max(60)
    .optional()
    .or(z.literal("")),
  casNumber: z
    .string()
    .regex(/^\d{2,7}-\d{2}-\d$/, "CAS number format looks wrong (expected e.g. 50-00-0)")
    .optional()
    .or(z.literal("")),
  molecularFormula: z.string().max(120).optional().or(z.literal("")),
  molecularWeight: z.string().max(60).optional().or(z.literal("")),
  smiles: z.string().max(500).optional().or(z.literal("")),
  inchi: z.string().max(500).optional().or(z.literal("")),
  applications: z.string().optional().or(z.literal("")),
  specifications: z.string().optional().or(z.literal("")),
  hazardPictograms: z.array(z.enum(HAZARD_CODES)).optional(),
  storageConditions: z.string().max(300).optional().or(z.literal("")),
  keywords: z.string().max(300).optional().or(z.literal("")),
  seoTitle: z.string().max(160).optional().or(z.literal("")),
  seoDescription: z.string().max(300).optional().or(z.literal("")),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});
